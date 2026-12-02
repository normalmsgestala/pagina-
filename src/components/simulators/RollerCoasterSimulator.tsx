// Equipo 1 · La Montaña Rusa.
// Fusión: motor físico real sobre una pista 3D (gravedad a lo largo del riel, fuerza normal
// por curvatura, fricción μ·N y aire), planetas, telemetría, alertas, cámaras orbital /
// seguimiento / primera persona y el minijuego «Michi-Coaster» (pescaditos y ronroneo),
// con el diagnóstico de errores de la versión anterior (caída en el rizo, no avanza,
// sale del carril, pasajero sin arnés), escenarios rápidos y componentes cartesianos.
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Eye, Gamepad2, ShieldCheck, AlertTriangle, BookOpen, Video } from 'lucide-react';
import { createPassengerMesh, createCartesianAxesGroup } from './threeHelpers';

type Restraint = 'harness' | 'lapbelt' | 'none';
type View = 'orbit' | 'follow' | 'pov';
type Fail = null | { kind: 'loop' | 'stall' | 'derail' | 'eject'; title: string; detail: string };

const UP = new THREE.Vector3(0, 1, 0);
const BASE_Y = 1.5;    // altura del valle y de la base del rizo (m)
const G_LIMIT = 8;     // más de 8 G: el diseño no es seguro (el carrito se saldría)

const PRESETS = {
  ok: { label: '✓ Diseño correcto', H: 30, R: 10, mu: 0.01, v0: 2, restraint: 'harness' as Restraint },
  loop: { label: '✗ Caída en el rizo', H: 20, R: 10, mu: 0.02, v0: 1, restraint: 'harness' as Restraint },
  stall: { label: '✗ No avanza (fricción)', H: 30, R: 10, mu: 0.25, v0: 1, restraint: 'harness' as Restraint },
  derail: { label: '✗ Sale del carril', H: 42, R: 6, mu: 0, v0: 4, restraint: 'harness' as Restraint },
  eject: { label: '✗ Sin arnés', H: 30, R: 10, mu: 0.01, v0: 2, restraint: 'none' as Restraint },
};
type PresetKey = keyof typeof PRESETS;

interface Params { H: number; R: number; m: number; mu: number; g: number; v0: number; restraint: Restraint; }

/** Pista con puntos densos (sin «ondas» de la interpolación): estación alta, caída suave,
 *  rizo circular de radio R, colina de ingravidez, curva en U y llegada. */
function trackPoints(H: number, R: number, g = 9.81) {
  const pts: THREE.Vector3[] = [];
  const add = (x: number, y: number, z: number) => pts.push(new THREE.Vector3(x, y, z));
  for (let x = -54; x < -50; x += 1) add(x, H + 0.02 * (-50 - x), 0);                // estación con 2 % de pendiente
  const D = 50;
  for (let i = 0; i <= 100; i++) { const u = i / 100; add(-50 + u * D, BASE_Y + (H - BASE_Y) * (1 + Math.cos(Math.PI * u)) / 2, 0); } // caída
  for (let x = 1; x < 6; x += 1) add(x, BASE_Y, 0);
  const loopStart = pts.length, n = Math.max(48, Math.ceil((2 * Math.PI * R) / 0.5));
  for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2; add(6 + R * Math.sin(a), BASE_Y + R - R * Math.cos(a), (k / n) * 3.2); } // rizo
  const loopEnd = pts.length - 1;
  for (let x = 7; x < 14; x += 1) add(x, BASE_Y, 3.2);
  // colina de ingravidez: campana suave cuya curvatura arriba no pasa de g/v² (≈ 0.2 G)
  const hb = Math.max(3, Math.min(0.45 * (H - BASE_Y), 12)), vTop2 = Math.max(4, 2 * g * (H - BASE_Y - hb));
  const sig = Math.max(6, Math.sqrt((hb * vTop2) / g * 1.25)), xc = 14 + 3 * sig;
  for (let x = 14; x <= 14 + 6 * sig; x += 0.8) add(x, BASE_Y + hb * Math.exp(-((x - xc) ** 2) / (2 * sig * sig)), 3.2);
  const xe = 14 + 6 * sig + 8;
  for (let x = 14 + 6 * sig + 1; x < xe; x += 1) add(x, BASE_Y, 3.2);
  const rr = 18;                                                                    // curva en U
  for (let i = 0; i <= 60; i++) { const f = (i / 60) * Math.PI; add(xe + rr * Math.sin(f), BASE_Y, 3.2 + rr - rr * Math.cos(f)); }
  for (let x = xe - 1; x > xe - 50; x -= 1) add(x, BASE_Y, 3.2 + 2 * rr);          // llegada
  const box = new THREE.Box3().setFromPoints(pts), center = box.getCenter(new THREE.Vector3());
  return { pts, loopStart, loopEnd, loopCenterX: 6, loopCenterY: BASE_Y + R, n: pts.length, center, size: box.getSize(new THREE.Vector3()).length() };
}

export const RollerCoasterSimulator: React.FC = () => {
  const [p, setP] = useState<Params>({ H: 30, R: 10, m: 250, mu: 0.01, g: 9.81, v0: 2, restraint: 'harness' });
  const pr = useRef(p); pr.current = p;
  const [view, setView] = useState<View>('orbit');
  const viewRef = useRef(view); viewRef.current = view;
  const [mode, setMode] = useState<'lab' | 'game'>('lab');
  const modeRef = useRef(mode); modeRef.current = mode;
  const [running, setRunning] = useState(false);
  const runRef = useRef(running); runRef.current = running;
  const [vectors, setVectors] = useState(true);
  const vecRef = useRef(vectors); vecRef.current = vectors;
  const [axes, setAxes] = useState(false);
  const axesRef = useRef(axes); axesRef.current = axes;
  const [guide, setGuide] = useState(false);
  const [fail, setFail] = useState<Fail>(null);
  const [toast, setToast] = useState('');
  const [hud, setHud] = useState({ v: 0, G: 1, N: 0, r: 0, Ek: 0, Ep: 0, loss: 0, E0: 1, pct: 0, vx: 0, vy: 0, ac: 0, x: 0, y: 0, maxG: 0, maxV: 0 });
  const [game, setGame] = useState({ score: 0, fish: 0, total: 0, energy: 100, ended: false, best: 0 });

  const mountRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ rebuild: () => void; reset: () => void; lean: (d: number) => void; boost: (on: boolean) => void } | null>(null);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbfe3f5); scene.fog = new THREE.Fog(0xbfe3f5, 120, 320);
    const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 700);
    const rd = new THREE.WebGLRenderer({ antialias: true }); rd.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.innerHTML = ''; el.appendChild(rd.domElement); rd.domElement.style.touchAction = 'none';
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9d89a, 0.9));
    const sun = new THREE.DirectionalLight(0xfff0d0, 0.9); sun.position.set(40, 80, 20); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ color: 0x9fd48a }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(10, 0, 20); scene.add(ground);
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(5 + (i % 4) * 1.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
      c.scale.y = 0.4; c.position.set(-120 + i * 21, 70 + (i % 3) * 10, -80 + (i * 37) % 220); scene.add(c);
    }
    const axesG = createCartesianAxesGroup(20); axesG.position.set(-60, 0.05, -12); scene.add(axesG);
    const M = (c: number, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

    // ---- pista y marco de referencia ----
    let curve!: THREE.CatmullRomCurve3, L = 1, info = trackPoints(28, 10);
    let tg: THREE.Group | null = null;
    let sStart = 0, yStart = 28, chainEnd = 0; // salida en lo más alto; la cadena lleva el carrito hasta el borde de la caída
    let fish: { m: THREE.Group; got: boolean }[] = [];
    const sideAt = (t: THREE.Vector3) => { const s = new THREE.Vector3().crossVectors(t, UP); return s.length() < 0.25 ? s.set(0, 0, 1) : s.normalize(); };
    const inLoopAt = (u: number) => { const idx = curve.getUtoTmapping(u, 0) * (info.n - 1); return idx > info.loopStart - 0.5 && idx < info.loopEnd + 0.5; };
    const frame = (s: number) => {
      const u = Math.min(Math.max(s / L, 0), 1), du = 1.2 / L, a = Math.max(u - du, 0), b = Math.min(u + du, 1);
      const pnt = curve.getPointAt(u), t = curve.getTangentAt(u).normalize();
      const k = curve.getTangentAt(b).sub(curve.getTangentAt(a)).divideScalar(Math.max(1e-3, (b - a) * L));
      let up: THREE.Vector3;
      const loop = inLoopAt(u);
      if (loop) { up = new THREE.Vector3(info.loopCenterX, info.loopCenterY, pnt.z).sub(pnt); up.addScaledVector(t, -up.dot(t)); if (up.lengthSq() < 1e-4) up.copy(UP); up.normalize(); }
      else { up = UP.clone().addScaledVector(new THREE.Vector3(k.x, 0, k.z), 6); up.addScaledVector(t, -up.dot(t)).normalize(); }
      return { p: pnt, t, k, up, loop };
    };
    const build = () => {
      const P = pr.current; info = trackPoints(P.H, P.R, P.g);
      curve = new THREE.CatmullRomCurve3(info.pts, false, 'centripetal'); L = curve.getLength();
      sStart = 0; yStart = -1;
      for (let d = 0; d < 20; d += 0.25) { const y = curve.getPointAt(d / L).y; if (y > yStart) { yStart = y; sStart = d; } }
      chainEnd = sStart; for (let d = sStart; d < L * 0.3; d += 0.25) if (curve.getTangentAt(d / L).y < -0.25) { chainEnd = d; break; }
      if (tg) scene.remove(tg); tg = new THREE.Group(); scene.add(tg); fish = [];
      // dos rieles + espina tipo rascador
      const rails: THREE.Vector3[][] = [[], []];
      for (let i = 0; i <= 600; i++) { const f = frame((i / 600) * L), sd = new THREE.Vector3().crossVectors(f.t, f.up).normalize(); rails[0].push(f.p.clone().addScaledVector(sd, 0.55)); rails[1].push(f.p.clone().addScaledVector(sd, -0.55)); }
      rails.forEach(r => tg!.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r), 600, 0.13, 6), M(0xe11d48, 0.4))));
      tg.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 0.2, 8), M(0xd9b27c, 0.95)));
      const tie = new THREE.BoxGeometry(1.4, 0.1, 0.25), tm = M(0xf2a6b8);
      for (let d = 0; d < L; d += 1.6) {
        const f = frame(d), sd = new THREE.Vector3().crossVectors(f.t, f.up).normalize();
        const mesh = new THREE.Mesh(tie, tm); mesh.position.copy(f.p); mesh.setRotationFromMatrix(new THREE.Matrix4().makeBasis(sd, f.up, f.t)); tg.add(mesh);
        if (d % 6.4 < 1.6 && f.p.y > 2.5 && !f.loop) {
          const h = f.p.y - 0.3, col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, h, 6), M(0xc9a36b)); col.position.set(f.p.x, h / 2, f.p.z); tg.add(col);
          const paw = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), M(0xffb7c8)); paw.scale.y = 0.4; paw.position.set(f.p.x, 0.2, f.p.z); tg.add(paw);
        }
      }
      // soporte del rizo y estación
      const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, P.R * 2 + BASE_Y, 8), M(0x94a3b8)); ls.position.set(6, (P.R * 2 + BASE_Y) / 2, -1.5); tg.add(ls);
      const st = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 5), M(0xf9e2c0)); st.position.set(-53, P.H - 0.6, 0); tg.add(st);
      const stc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, P.H - 1, 8), M(0xc9a36b)); stc.position.set(-53, (P.H - 1) / 2, 0); tg.add(stc);
      // arcos con orejitas
      [0.62, 0.86].forEach(u => {
        const f = frame(u * L), g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.3, 8, 28), M(0xff9f55)));
        [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 4), M(0xff9f55)); e.position.set(s * 2.2, 3.3, 0); e.rotation.z = -s * 0.35; g.add(e); });
        g.position.copy(f.p).add(new THREE.Vector3(0, 1.6, 0)); g.lookAt(g.position.clone().add(f.t)); tg!.add(g);
      });
      // ovillos de estambre
      [0xff6b9a, 0x6bc5ff, 0xffd36b, 0x9b7bff, 0x6bffb0].forEach((c, i) => {
        const f = frame((0.1 + i * 0.19) * L), s = sideAt(f.t), r = 1.6 + (i % 3);
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), M(c, 0.95)); b.position.copy(f.p).addScaledVector(s, (i % 2 ? -1 : 1) * (9 + r)); b.position.y = r; tg!.add(b);
      });
      // pescaditos del minijuego
      let n = 0;
      for (let u = 0.12; u < 0.97; u += 0.035) {
        const f = frame(u * L); if (Math.abs(f.t.y) > 0.55 || f.loop) continue;
        const lat = [-1, 0, 1][n++ % 3], sd = new THREE.Vector3().crossVectors(f.t, f.up).normalize();
        const pos = f.p.clone().addScaledVector(sd, lat * 1.2).addScaledVector(f.up, 1.3);
        const fg = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), M(0x22b8f0, 0.3)); body.scale.set(1.5, 0.8, 0.6); fg.add(body);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 3), M(0x22b8f0, 0.3)); tail.rotation.z = Math.PI / 2; tail.position.x = -0.8; fg.add(tail);
        fg.position.copy(pos); fg.visible = false; tg.add(fg); fish.push({ m: fg, got: false });
      }
    };

    // ---- michi-carrito con pasajero ----
    const cart = new THREE.Group(), pupils: THREE.Mesh[] = [], tail: THREE.Mesh[] = [];
    {
      const fur = M(0xf3a04a, 0.6), wh = M(0xffffff, 0.3), bk = M(0x222222), pk = M(0xff8fa3);
      const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), fur); body.scale.set(0.9, 0.6, 1.4); body.position.y = 0.6; cart.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), fur); head.position.set(0, 1.0, 1.25); cart.add(head);
      [-1, 1].forEach(s => {
        const e = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), fur); e.position.set(s * 0.33, 1.55, 1.2); e.rotation.z = -s * 0.25; cart.add(e);
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), wh); w.position.set(s * 0.24, 1.08, 1.72); cart.add(w);
        const pu = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), bk); pu.position.set(s * 0.24, 1.08, 1.86); cart.add(pu); pupils.push(pu);
        [-1, 1].forEach(z => { const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12), bk); wl.rotation.z = Math.PI / 2; wl.position.set(s * 0.9, 0.18, z * 0.85); cart.add(wl); });
      });
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), pk); nose.position.set(0, 0.95, 1.85); cart.add(nose);
      for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.16 - i * 0.008, 8, 6), i > 4 ? pk : fur); cart.add(t); tail.push(t); }
    }
    const passenger = createPassengerMesh(0x38bdf8, true); passenger.rotation.y = -Math.PI / 2; passenger.position.set(0, 0.85, -0.2); passenger.scale.setScalar(1.3); cart.add(passenger);
    scene.add(cart);
    let ejected: { obj: THREE.Group; v: THREE.Vector3 } | null = null;

    // ---- vectores con etiqueta ----
    const label = (t: string, c: string) => {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d')!;
      x.font = 'bold 32px sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = c; x.strokeText(t, 128, 44); x.fillStyle = '#fff'; x.fillText(t, 128, 44);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); s.scale.set(4, 1, 1); s.renderOrder = 9; return s;
    };
    const AR: Record<string, { a: THREE.ArrowHelper; s: THREE.Sprite }> = {};
    ([['g', 0xe53935, 'Gravedad'], ['n', 0x2e9d4f, 'Normal'], ['c', 0x1e6fff, 'Centrípeta'], ['f', 0xff8f00, 'Fricción'], ['v', 0x111827, 'Velocidad']] as const).forEach(([k, c, t]) => {
      const a = new THREE.ArrowHelper(UP, new THREE.Vector3(), 1, c, 0.6, 0.35);
      (a.line.material as THREE.Material).depthTest = false; (a.cone.material as THREE.Material).depthTest = false; a.renderOrder = 8; scene.add(a);
      const s = label(t, '#' + c.toString(16).padStart(6, '0')); scene.add(s); AR[k] = { a, s };
    });
    const arrow = (k: string, o: THREE.Vector3, v: THREE.Vector3, ref: number) => {
      const A = AR[k], len = (v.length() / ref) * 2.6, on = vecRef.current && len > 0.15 && viewRef.current !== 'pov';
      A.a.visible = A.s.visible = on; if (!on) return;
      const d = v.clone().normalize(), l = Math.min(len, 9); A.a.position.copy(o); A.a.setDirection(d); A.a.setLength(l, Math.min(0.6, l * 0.4), 0.3); A.s.position.copy(o).addScaledVector(d, l + 0.7);
    };

    // ---- estado ----
    const S = { s: 0, v: 0, loss: 0, maxG: 0, maxV: 0, score: 0, fish: 0, en: 100, done: false, idle: 0, T: 0, N: new THREE.Vector3(), Nup: 0, fr: 0, failed: null as Fail, failT: 0, stopped: false };
    let upV = UP.clone(), lean = 0, leanT = 0, boost = false, E0 = 1, lastToast = '', lastToastT = -9;
    const warn = (m: string) => { if (m === lastToast && S.T - lastToastT < 3) return; lastToast = m; lastToastT = S.T; setToast(m); setTimeout(() => setToast(t => (t === m ? '' : t)), 2600); };
    const reset = () => {
      const P = pr.current;
      Object.assign(S, { s: sStart, v: P.v0, loss: 0, maxG: 0, maxV: 0, score: 0, fish: 0, en: 100, done: false, idle: 0, failed: null, failT: 0, stopped: false });
      E0 = P.m * P.g * yStart + 0.5 * P.m * P.v0 * P.v0; upV = UP.clone(); lean = leanT = 0;
      if (ejected) { scene.remove(ejected.obj); cart.add(passenger); passenger.position.set(0, 0.85, -0.2); passenger.rotation.set(0, -Math.PI / 2, 0); ejected = null; }
      fish.forEach(f => { f.got = false; f.m.visible = modeRef.current === 'game'; });
      setFail(null); setGame(g => ({ ...g, score: 0, fish: 0, total: fish.length, energy: 100, ended: false }));
    };
    const failNow = (f: NonNullable<Fail>) => { if (S.failed || modeRef.current === 'game') return; S.failed = f; S.failT = 0; setFail(f); };

    const phys = (dt: number) => {
      const P = pr.current, f = frame(S.s), g = P.g, v = S.v;
      const w = f.k.clone().multiplyScalar(v * v); w.y += g;          // N/m = v²·κ + g·ŷ
      S.Nup = w.dot(f.up);                                           // con signo, hacia el «piso» del carrito
      S.N = w.clone().sub(f.t.clone().multiplyScalar(w.dot(f.t)));   // perpendicular al riel
      S.fr = P.mu * S.N.length() + P.mu * 0.05 * v * v;              // fricción + aire, por unidad de masa
      const aG = -g * f.t.y + (boost && modeRef.current === 'game' && S.en > 0 ? 10 : 0);
      let aF: number;
      if (Math.abs(v) < 0.05 && Math.abs(aG) <= S.fr) { S.v = 0; aF = 0; } else aF = -(v !== 0 ? Math.sign(v) : Math.sign(aG)) * S.fr;
      if (S.v !== 0 || aF !== 0) { S.v += (aG + aF) * dt; S.loss += P.m * Math.abs(aF) * Math.abs(S.v) * dt; }
      if (S.s < chainEnd && S.v < 2) S.v = 2; // cadena de arrastre en la estación
      S.s += S.v * dt; if (S.s < 0) { S.s = 0; S.v = Math.max(0, S.v); }
      return f;
    };
    const step = (dt: number) => {
      const P = pr.current;
      if (S.failed) { S.failT += dt; if (S.failT > 2.6 && !S.stopped) { S.stopped = true; setRunning(false); } return; }
      if (S.done) return;
      let f = frame(S.s); for (let i = 0; i < 6; i++) f = phys(dt / 6);
      S.T += dt;
      if (boost && modeRef.current === 'game' && S.en > 0) S.en = Math.max(0, S.en - 30 * dt); else S.en = Math.min(100, S.en + 6 * dt);
      const G = S.N.length() / P.g; S.maxG = Math.max(S.maxG, G); S.maxV = Math.max(S.maxV, Math.abs(S.v));
      // diagnóstico con la física real
      if (f.loop && S.Nup < -0.05 * P.g && Math.abs(S.v) > 0.1) failNow({ kind: 'loop', title: 'Caída en el rizo: la velocidad no alcanzó', detail: `Arriba del rizo se necesita v² ≥ g·R (v ≥ ${Math.sqrt(P.g * P.R).toFixed(1)} m/s). La fuerza normal se volvió negativa y el carrito se despegó del riel. Sube la altura inicial o baja el radio.` });
      else if (G > G_LIMIT) failNow({ kind: 'derail', title: `Sale del carril: ${G.toFixed(1)} G`, detail: `Con h₀ = ${P.H} m y R = ${P.R} m la fuerza normal en el fondo del rizo supera ${G_LIMIT} G: las ruedas y el pasajero no lo resisten. Baja la altura o agranda el rizo.` });
      else if (f.loop && f.up.y < -0.5 && (P.restraint === 'none' || (P.restraint === 'lapbelt' && S.Nup < 0.3 * P.g))) failNow({ kind: 'eject', title: 'El pasajero se desprende en la inversión', detail: P.restraint === 'none' ? 'De cabeza en el rizo, sin sujeción nada lo mantiene en el asiento. Usa arnés de hombros.' : 'Con solo cinturón y casi 0 G arriba del rizo, el pasajero se levanta del asiento. Usa arnés de hombros.' });
      if (G < 0.15 && Math.abs(S.v) > 3) warn('Fuerza normal ≈ 0: sensación de ingravidez');
      else if (G > 4.5 && G <= G_LIMIT) warn(`¡Fuerza G alta! (${G.toFixed(1)} G)`);
      S.idle = Math.abs(S.v) < 0.2 ? S.idle + dt : 0;
      if (S.idle > 1.2 && f.t.y > -0.05 && S.T > 1) failNow({ kind: 'stall', title: 'No avanza: el carrito se detuvo', detail: `La fricción (μ = ${P.mu.toFixed(2)}) y la altura no alcanzan: la energía mecánica se convirtió en calor antes de terminar. Sube h₀ o baja μ.` });
      if (S.s >= L - 0.3 || (S.idle > 3 && modeRef.current === 'game')) finish();
      if (modeRef.current === 'game') lean += (leanT - lean) * Math.min(1, dt * 6);
    };
    const finish = () => {
      S.done = true;
      if (modeRef.current !== 'game') { warn('✔ Recorrido completo'); setRunning(false); return; }
      S.score += Math.round(S.maxV * 2);
      let best = 0; try { best = Math.max(Number(localStorage.getItem('leaf-coaster-record')) || 0, S.score); localStorage.setItem('leaf-coaster-record', String(best)); } catch { /* nada */ }
      setGame(g => ({ ...g, score: S.score, fish: S.fish, ended: true, best }));
    };

    // ---- cámara ----
    let th = 1.25, ph = 1.1, dist = 125, yaw = 0, pitch = 0, drag = false, px = 0, py = 0;
    const q = new THREE.Quaternion(), fix = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI);
    const draw = () => {
      const P = pr.current, f = frame(S.s), t = f.t, G = S.N.length() / P.g;
      upV.lerp(f.up, 0.25); upV.sub(t.clone().multiplyScalar(upV.dot(t))).normalize();
      const side = new THREE.Vector3().crossVectors(upV, t).normalize();
      let pos = f.p.clone().addScaledVector(new THREE.Vector3().crossVectors(t, upV).normalize(), lean * 1.2).addScaledVector(upV, 0.35);
      if (S.failed && S.failed.kind === 'loop') { const d = 0.5 * P.g * Math.min(S.failT, 2.5) ** 2; pos.y = Math.max(0.6, pos.y - d); }
      if (S.failed && S.failed.kind === 'derail') pos = pos.addScaledVector(t, Math.abs(S.v) * Math.min(S.failT, 1.5)).add(new THREE.Vector3(0, 6 * Math.min(S.failT, 1.5) - 4.9 * Math.min(S.failT, 1.5) ** 2, 0));
      const mat = new THREE.Matrix4().makeBasis(side, upV, t); cart.position.copy(pos); cart.setRotationFromMatrix(mat); q.setFromRotationMatrix(mat);
      if (S.failed && S.failed.kind === 'eject' && !ejected) { const wp = new THREE.Vector3(); passenger.getWorldPosition(wp); cart.remove(passenger); passenger.position.copy(wp); scene.add(passenger); ejected = { obj: passenger, v: t.clone().multiplyScalar(S.v * 0.4) }; }
      if (ejected && ejected.obj.position.y > 0.4) { ejected.v.y -= P.g * 0.016; ejected.obj.position.addScaledVector(ejected.v, 0.016); ejected.obj.rotation.x += 0.08; }
      cart.visible = viewRef.current !== 'pov';
      pupils.forEach(pu => pu.scale.setScalar(Math.min(2.4, 0.8 + G * 0.35)));
      tail.forEach((s, i) => s.position.set(Math.sin(S.T * (4 + Math.abs(S.v) * 0.2) + i * 0.7) * 0.12 * (i + 1), 0.75 + i * 0.13, -1.35 - i * 0.22));
      const c = pos.clone().addScaledVector(upV, 1.6), ref = P.m * 9.81;
      arrow('g', c, new THREE.Vector3(0, -P.m * P.g, 0), ref); arrow('n', c, S.N.clone().multiplyScalar(P.m), ref);
      arrow('c', c, f.k.clone().multiplyScalar(P.m * S.v * S.v), ref); arrow('f', c, t.clone().multiplyScalar(-Math.sign(S.v || 1) * S.fr * P.m), ref);
      arrow('v', c, t.clone().multiplyScalar(S.v * ref / 30), ref);
      axesG.visible = axesRef.current && viewRef.current !== 'pov';
      fish.forEach(fi => { if (!fi.m.visible || fi.got) return; fi.m.rotation.y = S.T * 3; if (fi.m.position.distanceTo(c.clone().addScaledVector(upV, -0.3)) < 0.95) { fi.got = true; fi.m.visible = false; S.fish++; S.score += 100; warn('🐟 ¡Michi-premio! +100'); } });
      if (viewRef.current === 'pov') {
        const e = pos.clone().addScaledVector(upV, 1.8).addScaledVector(t, 1.2), sh = 0.015 * Math.min(G, 4) * Math.min(1, Math.abs(S.v) / 10);
        cam.position.copy(e).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(sh));
        cam.quaternion.copy(q).multiply(fix).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'))); cam.fov = 62 + Math.min(25, Math.abs(S.v) * 0.6);
        if (!drag) { yaw *= 0.95; pitch *= 0.95; }
      } else if (viewRef.current === 'follow') {
        const back = pos.clone().addScaledVector(t, -14).add(new THREE.Vector3(0, 7, 0)); cam.position.lerp(back, 0.08); cam.lookAt(pos); cam.fov = 55;
      } else { const C = info.center; cam.fov = 50; cam.position.set(C.x + dist * Math.sin(ph) * Math.cos(th), C.y + dist * Math.cos(ph), C.z + dist * Math.sin(ph) * Math.sin(th)); cam.lookAt(C.x, C.y, C.z); }
      cam.updateProjectionMatrix();
      return { f, G, pos };
    };

    let raf = 0, last = performance.now(), lastUi = 0;
    const size = () => { const w = el.clientWidth, h = el.clientHeight; rd.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const loop = (n: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (n - last) / 1000); last = n;
      if (runRef.current) step(dt);
      const { f, G, pos } = draw(); rd.render(scene, cam);
      if (n - lastUi > 100) {
        lastUi = n; const P = pr.current, Ek = 0.5 * P.m * S.v * S.v, Ep = P.m * P.g * pos.y, k = f.k.length();
        setHud({ v: Math.abs(S.v), G, N: S.N.length() * P.m, r: k > 0.005 ? 1 / k : 0, Ek, Ep, loss: S.loss, E0, pct: S.s / L, vx: S.v * f.t.x, vy: S.v * f.t.y, ac: S.v * S.v * k, x: pos.x, y: pos.y, maxG: S.maxG, maxV: S.maxV });
        if (modeRef.current === 'game') setGame(gm => ({ ...gm, score: S.score, fish: S.fish, energy: S.en, total: fish.length }));
      }
    };
    // ---- entrada ----
    const dom = rd.domElement;
    const onDown = (e: PointerEvent) => { drag = true; px = e.clientX; py = e.clientY; dom.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      if (!drag) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
      if (viewRef.current === 'pov') { yaw = Math.max(-1.2, Math.min(1.2, yaw - dx * 0.005)); pitch = Math.max(-0.6, Math.min(0.6, pitch - dy * 0.005)); }
      else { th -= dx * 0.006; ph = Math.max(0.2, Math.min(1.5, ph - dy * 0.006)); }
    };
    const onUp = () => { drag = false; };
    const onWheel = (e: WheelEvent) => { if (viewRef.current !== 'orbit') return; e.preventDefault(); dist = Math.max(30, Math.min(260, dist + e.deltaY * 0.1)); };
    const keys = (e: KeyboardEvent, down: boolean) => {
      if (modeRef.current !== 'game' || (e.target as HTMLElement)?.closest?.('input,select,textarea')) return;
      if (!(e.target as HTMLElement)?.closest?.('[data-sim="coaster"]') && (e.target as HTMLElement) !== document.body) return;
      if (e.code === 'Space') { e.preventDefault(); boost = down; }
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); leanT = down ? -1 : 0; }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); leanT = down ? 1 : 0; }
    };
    const kd = (e: KeyboardEvent) => keys(e, true), ku = (e: KeyboardEvent) => keys(e, false);
    dom.addEventListener('pointerdown', onDown); dom.addEventListener('pointermove', onMove); dom.addEventListener('pointerup', onUp); dom.addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', size);
    const ro = new ResizeObserver(size); ro.observe(el);
    api.current = { rebuild: () => { build(); reset(); }, reset, lean: d => { leanT = d; }, boost: on => { boost = on; } };
    try { setGame(g => ({ ...g, best: Number(localStorage.getItem('leaf-coaster-record')) || 0 })); } catch { /* nada */ }
    size(); build(); reset(); raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      dom.removeEventListener('pointerdown', onDown); dom.removeEventListener('pointermove', onMove); dom.removeEventListener('pointerup', onUp); dom.removeEventListener('wheel', onWheel);
      removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', size);
      rd.dispose(); api.current = null;
    };
  }, []);

  // Reconstruir la pista al cambiar altura o radio; reiniciar al cambiar el resto
  useEffect(() => { api.current?.rebuild(); setRunning(false); }, [p.H, p.R, p.g]);
  useEffect(() => { api.current?.reset(); setRunning(false); }, [p.v0, p.restraint, p.m, p.mu]);

  const set = (patch: Partial<Params>) => setP(x => ({ ...x, ...patch }));
  const preset = (k: PresetKey) => { const s = PRESETS[k]; setP(x => ({ ...x, H: s.H, R: s.R, mu: s.mu, v0: s.v0, restraint: s.restraint })); setTimeout(() => { api.current?.reset(); setRunning(true); }, 60); };
  const play = () => { if (fail || hud.pct > 0.99) api.current?.reset(); setRunning(r => !r); };
  const startGame = () => { setMode('game'); modeRef.current = 'game'; setView('pov'); api.current?.reset(); setRunning(true); };
  const toLab = () => { setMode('lab'); modeRef.current = 'lab'; setView('orbit'); api.current?.reset(); setRunning(false); };

  // Predicción antes de lanzar (energía, sin fricción) — como en la versión anterior
  const hMin = BASE_Y + 2.5 * p.R, gBottom = 1 + (2 * (p.H - BASE_Y) + p.v0 * p.v0 / p.g) / p.R;
  const banner = fail ? { bad: true, title: fail.title, detail: fail.detail }
    : p.H < hMin ? { bad: true, title: 'Predicción: no completará el rizo', detail: `Sin fricción se necesita h₀ ≥ h_base + 2.5·R = ${hMin.toFixed(1)} m. Lánzalo para ver dónde falla.` }
      : gBottom > G_LIMIT ? { bad: true, title: `Predicción: ${gBottom.toFixed(1)} G en el fondo del rizo`, detail: `Más de ${G_LIMIT} G no es seguro. Lánzalo para ver qué pasa.` }
        : { bad: false, title: 'Diseño dentro del rango seguro', detail: `Rango sin fricción: h₀ entre ${hMin.toFixed(1)} m y ≈ ${(BASE_Y + (G_LIMIT - 1) * p.R / 2).toFixed(1)} m para R = ${p.R} m. La fricción pide un poco más de altura.` };
  const pct = (x: number) => `${Math.max(0, Math.min(100, (x / Math.max(1, hud.E0)) * 100))}%`;
  const btn = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer';
  const range = 'mt-1 w-full h-2 accent-amber-500 cursor-pointer';
  const row = (k: string, v: string) => <div className="flex justify-between gap-2 border-b border-dotted border-slate-800"><span className="text-slate-400">{k}</span><b className="text-white">{v}</b></div>;
  const hold = (fn: (on: boolean) => void) => ({ onPointerDown: () => fn(true), onPointerUp: () => fn(false), onPointerLeave: () => fn(false), onPointerCancel: () => fn(false) });

  return <div data-sim="coaster" className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-xl">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-xs">
      <span className="font-display text-sm font-bold text-white">🎢 Equipo 1 · La Montaña Rusa — energía, fuerza normal y rizo 3D</span>
      <div className="flex flex-wrap gap-2">
        <button onClick={toLab} aria-pressed={mode === 'lab'} className={`${btn} ${mode === 'lab' ? 'border-sky-400 bg-sky-500 text-slate-950' : 'border-slate-700 text-slate-300'}`}><Eye size={14} /> Laboratorio</button>
        <button onClick={startGame} aria-pressed={mode === 'game'} className={`${btn} ${mode === 'game' ? 'border-amber-400 bg-amber-500 text-slate-950' : 'border-slate-700 text-slate-300'}`}><Gamepad2 size={14} /> Subirte (minijuego)</button>
        <button onClick={() => setGuide(g => !g)} aria-expanded={guide} className={`${btn} border-slate-700 text-slate-300`}><BookOpen size={14} /> Guía</button>
      </div>
    </div>

    {guide && <div className="space-y-2 border-b border-slate-800 bg-slate-900/70 px-5 py-4 text-sm leading-relaxed text-slate-200">
      <p><b className="text-amber-300">Energía.</b> En la estación el carrito tiene energía potencial E_p = m·g·h; al bajar se vuelve cinética E_c = ½·m·v². La fricción (μ) y el aire convierten una parte en calor: por eso la barra «pérdidas» crece.</p>
      <p><b className="text-amber-300">Fuerza normal.</b> Es lo que el riel empuja al carrito: N/m = v²·κ + g (κ = 1/radio de la curva). En el fondo de los valles y del rizo es grande (sientes más G); en la cima de la colina baja casi a 0 (ingravidez).</p>
      <p><b className="text-amber-300">El rizo.</b> Arriba se necesita v² ≥ g·R para que la normal no sea negativa; sin fricción eso pide h₀ ≥ h_base + 2.5·R. Prueba los escenarios con ✗ para ver cada error.</p>
      <p><b className="text-amber-300">Minijuego.</b> Inclínate con ← → (o A/D) para atrapar pescaditos y usa el ronroneo (Espacio) para ganar velocidad sin gastar toda tu energía.</p>
    </div>}

    <div className={`flex flex-wrap items-start justify-between gap-2 border-b px-4 py-2.5 text-xs ${banner.bad ? 'border-rose-500/40 bg-rose-950/80 text-rose-200' : 'border-slate-800 bg-emerald-950/40 text-emerald-200'}`} aria-live="polite">
      <div className="flex items-start gap-2">{banner.bad ? <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-400" /> : <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-400" />}<div><b className="block">{banner.title}</b><span className="opacity-90">{banner.detail}</span></div></div>
      {mode === 'lab' && <div className="flex flex-wrap gap-1.5">{(Object.keys(PRESETS) as PresetKey[]).map(k => <button key={k} onClick={() => preset(k)} className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${k === 'ok' ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200' : 'border-rose-500/50 bg-rose-500/15 text-rose-200'}`}>{PRESETS[k].label}</button>)}</div>}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12">
      <div className="space-y-3 border-b border-slate-800 p-3 sm:p-4 lg:col-span-8 lg:border-b-0 lg:border-r">
        <div className="relative overflow-hidden rounded-xl border border-slate-800">
          <div ref={mountRef} className="h-[340px] w-full cursor-grab sm:h-[420px]" aria-label="Montaña rusa en 3D; arrastra para girar la cámara" role="img" />
          {toast && <div className="pointer-events-none absolute left-1/2 top-3 max-w-[80%] -translate-x-1/2 rounded-lg bg-slate-950/85 px-3 py-1.5 text-center text-xs font-bold text-amber-300">{toast}</div>}
          {mode === 'game' && <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-950/80 px-3 py-2 font-mono text-xs leading-5">
            <div>Puntos <b className="text-amber-300">{game.score}</b> · Récord {game.best}</div>
            <div>🐟 {game.fish}/{game.total} · {hud.v.toFixed(0)} m/s · {hud.G.toFixed(1)} G</div>
            <div className="mt-1 h-2 w-36 overflow-hidden rounded bg-slate-700"><div className="h-full bg-amber-400" style={{ width: `${game.energy}%` }} /></div>
          </div>}
          {mode === 'game' && game.ended && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80 p-4 text-center">
            <b className="font-display text-2xl text-amber-300">¡Vuelta terminada!</b>
            <span>Puntos <b>{game.score}</b> · Pescaditos <b>{game.fish}/{game.total}</b> · Récord <b>{game.best}</b></span>
            <span className="text-xs text-slate-300">Velocidad máxima {hud.maxV.toFixed(1)} m/s · {hud.maxG.toFixed(1)} G máx.</span>
            <div className="flex gap-2"><button onClick={startGame} className={`${btn} border-amber-400 bg-amber-500 text-slate-950`}>Otra vuelta</button><button onClick={toLab} className={`${btn} border-slate-600 text-slate-200`}>Volver al laboratorio</button></div>
          </div>}
        </div>

        {mode === 'game'
          ? <div className="grid grid-cols-3 gap-2">
            <button {...hold(on => api.current?.lean(on ? -1 : 0))} className="min-h-12 rounded-xl border border-slate-600 bg-slate-800 text-lg font-bold">◀</button>
            <button {...hold(on => api.current?.boost(on))} className="min-h-12 rounded-xl bg-amber-500 font-bold text-slate-950">Ronronear</button>
            <button {...hold(on => api.current?.lean(on ? 1 : 0))} className="min-h-12 rounded-xl border border-slate-600 bg-slate-800 text-lg font-bold">▶</button>
            <p className="col-span-3 text-center text-xs text-slate-400">Teclado: Espacio para ronronear · ← → o A D para inclinarte · arrastra para mirar</p>
          </div>
          : <div className="flex flex-wrap items-center gap-2">
            <button onClick={play} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 font-bold text-slate-950">{running ? <Pause size={16} /> : <Play size={16} />}{running ? 'Pausar' : 'Lanzar el carrito'}</button>
            <button onClick={() => { api.current?.reset(); setRunning(false); }} className={`${btn} min-h-11 border-slate-700 text-slate-200`}><RotateCcw size={14} /> Reiniciar</button>
            <div className="flex gap-1" role="group" aria-label="Cámara">
              {([['orbit', 'Orbital'], ['follow', 'Seguir'], ['pov', 'Primera persona']] as const).map(([v, l]) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`${btn} min-h-11 ${view === v ? 'border-sky-400 bg-sky-500/20 text-sky-200' : 'border-slate-700 text-slate-300'}`}>{v === 'orbit' && <Video size={13} />}{l}</button>)}
            </div>
          </div>}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
            <span className="font-bold uppercase text-slate-400">Conservación de la energía</span>
            <div className="flex h-3 overflow-hidden rounded bg-slate-800" aria-hidden="true"><i className="block h-full bg-emerald-500" style={{ width: pct(hud.Ek) }} /><i className="block h-full bg-sky-500" style={{ width: pct(hud.Ep) }} /><i className="block h-full bg-rose-500" style={{ width: pct(hud.loss) }} /></div>
            {row('Cinética ½·m·v²', `${(hud.Ek / 1000).toFixed(1)} kJ`)}{row('Potencial m·g·h', `${(hud.Ep / 1000).toFixed(1)} kJ`)}{row('Pérdidas (calor)', `${(hud.loss / 1000).toFixed(1)} kJ`)}{row('Total', `${((hud.Ek + hud.Ep + hud.loss) / 1000).toFixed(1)} kJ`)}
          </div>
          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3 font-mono text-[11px]">
            <span className="font-sans text-xs font-bold uppercase text-slate-400">Telemetría</span>
            {row('Velocidad', `${hud.v.toFixed(1)} m/s (${(hud.v * 3.6).toFixed(0)} km/h)`)}{row('Fuerza G', `${hud.G.toFixed(2)} G`)}{row('Fuerza normal', hud.N >= 1e4 ? `${(hud.N / 1000).toFixed(1)} kN` : `${hud.N.toFixed(0)} N`)}{row('Radio de la curva', hud.r ? `${hud.r.toFixed(1)} m` : 'recta')}{row('Recorrido', `${(hud.pct * 100).toFixed(0)} %`)}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 font-mono text-[11px]">
          <span className="font-bold uppercase text-slate-400">Plano cartesiano:</span>
          <span><b className="text-emerald-400">v⃗</b> = ({hud.vx.toFixed(1)} î, {hud.vy.toFixed(1)} ĵ) m/s</span>
          <span><b className="text-sky-400">a_c</b> = {hud.ac.toFixed(1)} m/s²</span>
          <span><b className="text-rose-400">F⃗_g</b> = (0 î, −{(p.m * p.g).toFixed(0)} ĵ) N</span>
          <span className="text-slate-400">(x, y) = ({hud.x.toFixed(1)}, {hud.y.toFixed(1)}) m</span>
        </div>
      </div>

      <div className="space-y-4 bg-slate-900/90 p-4 text-xs lg:col-span-4">
        <span className="block font-bold uppercase text-slate-400">Variables de diseño</span>
        {([['Altura inicial h₀', `${p.H} m`, 'H', 12, 45, 1], ['Radio del rizo R', `${p.R} m`, 'R', 5, 12, 0.5], ['Impulso inicial v₀', `${p.v0} m/s`, 'v0', 0, 12, 0.5], ['Masa del carrito m', `${p.m} kg`, 'm', 100, 500, 10], ['Fricción en el riel μ', p.mu.toFixed(3), 'mu', 0, 0.3, 0.005]] as const).map(([l, v, k, a, b, s]) =>
          <label key={k} className="block"><span className="flex justify-between text-slate-300"><span>{l}</span><b className="font-mono text-amber-300">{v}</b></span>
            <input type="range" className={range} min={a} max={b} step={s} value={p[k]} disabled={running && mode === 'lab'} onChange={e => set({ [k]: +e.target.value } as Partial<Params>)} /></label>)}
        <label className="block text-slate-300">Gravedad del lugar
          <select className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-2" value={p.g} onChange={e => set({ g: +e.target.value })}>
            <option value={9.81}>Tierra · 9.81 m/s²</option><option value={1.62}>Luna · 1.62 m/s²</option><option value={3.71}>Marte · 3.71 m/s²</option><option value={24.79}>Júpiter · 24.79 m/s²</option>
          </select></label>
        <div>
          <span className="mb-1.5 block font-bold text-slate-300">Sujeción del pasajero</span>
          <div className="grid grid-cols-3 gap-1.5">{([['harness', 'Arnés de hombros'], ['lapbelt', 'Cinturón'], ['none', 'Sin sujeción']] as const).map(([k, l]) =>
            <button key={k} onClick={() => set({ restraint: k })} aria-pressed={p.restraint === k} className={`rounded-lg border px-1.5 py-2 text-[11px] font-semibold ${p.restraint === k ? (k === 'harness' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-rose-400 bg-rose-500/20 text-rose-200') : 'border-slate-700 bg-slate-800 text-slate-400'}`}>{l}</button>)}</div>
        </div>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={vectors} onChange={e => setVectors(e.target.checked)} className="h-4 w-4" /> Mostrar vectores (gravedad, normal, centrípeta, fricción, velocidad)</label>
          <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={axes} onChange={e => setAxes(e.target.checked)} className="h-4 w-4" /> Plano cartesiano XYZ</label>
        </div>
        <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px]">
          {row('h₀ mínima (sin fricción)', `${hMin.toFixed(1)} m`)}{row('v mínima arriba del rizo', `${Math.sqrt(p.g * p.R).toFixed(1)} m/s`)}{row('G previstas en el fondo', `${gBottom.toFixed(1)} G`)}{row('G máx. de esta vuelta', `${hud.maxG.toFixed(1)} G`)}
        </div>
      </div>
    </div>
  </div>;
};

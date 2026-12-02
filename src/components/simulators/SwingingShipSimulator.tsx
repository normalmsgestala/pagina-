// Equipo 3 · El Barco de Vaivén — péndulo físico.
// Fusión: motor físico RK4 con motor asistido, escenarios, vectores, gráfica en vivo,
// arrastre del barco y minijuego en primera persona (simuladores «Barco Vikingo»),
// con el diagnóstico de la versión anterior (no oscila / sobreamortiguado / límite ±75°)
// y los componentes cartesianos de velocidad y fuerza.
import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Zap, Eye, Gamepad2, ShieldCheck, AlertTriangle, BookOpen } from 'lucide-react';

const RAD = Math.PI / 180;
const LIMIT = 75; // grados que permite la estructura en «A»

interface Phys {
  th: number; w: number; a: number; L: number; m: number; b: number; g: number; motor: number;
  auto: boolean; pulse: number; pulseDir: number; paused: boolean; dragging: boolean; t: number;
  F: { Fg: number; T: number; Ft: number; Fm: number; Ff: number; G: number };
}
type VecKey = 'g' | 't' | 'r' | 'm' | 'f';
const VEC: { k: VecKey; label: string; color: string }[] = [
  { k: 'g', label: 'Gravedad (m·g)', color: '#60a5fa' },
  { k: 't', label: 'Tensión del brazo (T)', color: '#4ade80' },
  { k: 'r', label: 'Restauradora (−m·g·senθ)', color: '#c084fc' },
  { k: 'm', label: 'Impulso del motor', color: '#fbbf24' },
  { k: 'f', label: 'Fricción / aire', color: '#f87171' },
];
const PRESETS = {
  familiar: { label: 'Suave familiar', L: 12, m: 2200, motor: 3200, b: 140, th: 25 },
  extrema: { label: 'Feria extrema', L: 16, m: 2600, motor: 13500, b: 60, th: 50 },
  ideal: { label: 'Sin fricción (ideal)', L: 12, m: 2000, motor: 0, b: 0, th: 60 },
  freno: { label: 'Freno de emergencia', L: 12, m: 2200, motor: 0, b: 1100, th: 60 },
} as const;
type Preset = keyof typeof PRESETS;

export const SwingingShipSimulator: React.FC = () => {
  const P = useRef<Phys>({ th: 35 * RAD, w: 0, a: 0, L: 12, m: 2200, b: 120, g: 9.81, motor: 4500, auto: true, pulse: 0, pulseDir: 1, paused: false, dragging: false, t: 0, F: { Fg: 0, T: 0, Ft: 0, Fm: 0, Ff: 0, G: 1 } });
  const hist = useRef<{ t: number; th: number; w: number; G: number }[]>([]);
  const game = useRef({ on: false, score: 0, best: 0, combo: 1, time: 60, maxDeg: 0, rings: [] as { deg: number; side: number; on: boolean; pts: number }[], parts: [] as { x: number; y: number; vx: number; vy: number; life: number }[], fb: '', fbT: 0, fbCol: '#fbbf24', cool: 0, over: false });
  const vis = useRef<{ show: Record<VecKey, boolean>; scale: number; plot: 'th' | 'w' | 'G' }>({ show: { g: true, t: true, r: true, m: true, f: true }, scale: 1, plot: 'th' });

  const simRef = useRef<HTMLCanvasElement>(null);
  const plotRef = useRef<HTMLCanvasElement>(null);
  const povRef = useRef<HTMLCanvasElement>(null);

  const [mode, setMode] = useState<'sim' | 'pov'>('sim');
  const modeRef = useRef(mode); modeRef.current = mode;
  const [ctl, setCtl] = useState({ L: 12, m: 2200, motor: 4500, b: 120, g: 9.81, auto: true, th0: 35 });
  const [paused, setPaused] = useState(false);
  const [show, setShow] = useState(vis.current.show);
  const [scale, setScale] = useState(1);
  const [plot, setPlot] = useState<'th' | 'w' | 'G'>('th');
  const [read, setRead] = useState({ ...P.current.F, th: 0, w: 0, a: 0, v: 0, h: 0, maxDeg: 0 });
  const [hud, setHud] = useState({ on: false, score: 0, best: 0, combo: 1, time: 60, maxDeg: 0, ended: false });
  const [guide, setGuide] = useState(false);

  // ---- Física (RK4 con sub-pasos) ----
  const motorForce = (th: number, w: number) => {
    const p = P.current; let f = 0;
    if (p.pulse > 0) f += p.pulseDir * Math.max(p.motor, 5500) * 1.45;
    if (p.auto && p.motor > 0) {
      const zone = Math.exp(-(th * th) / (2 * 0.42 * 0.42));
      const maxA = 0.35 + (p.motor / 15000) * 1.45;
      const eA = Math.acos(Math.max(-1, Math.min(1, Math.cos(th) - (p.L * w * w) / (2 * p.g))));
      if (eA < maxA) { const dir = Math.abs(w) > 0.03 ? Math.sign(w) : Math.abs(th) < 0.05 ? 1 : 0; f += dir * p.motor * zone; }
    }
    return f;
  };
  const accel = (th: number, w: number) => { const p = P.current; return (-p.m * p.g * Math.sin(th) - p.b * p.L * w + motorForce(th, w)) / (p.m * p.L); };
  const forces = () => {
    const p = P.current, Fm = motorForce(p.th, p.w);
    p.F = { Fg: p.m * p.g, T: p.m * p.g * Math.cos(p.th) + p.m * p.L * p.w * p.w, Ft: -p.m * p.g * Math.sin(p.th), Fm, Ff: -p.b * p.L * p.w, G: Math.cos(p.th) + (p.L * p.w * p.w) / p.g };
    p.a = (p.F.Ft + p.F.Ff + Fm) / (p.m * p.L);
  };
  const step = (dt: number) => {
    const p = P.current;
    if (p.paused || p.dragging) { forces(); return; }
    const n = 8, h = dt / n;
    for (let i = 0; i < n; i++) {
      const th = p.th, w = p.w;
      const k1t = w, k1w = accel(th, w);
      const k2t = w + h / 2 * k1w, k2w = accel(th + h / 2 * k1t, k2t);
      const k3t = w + h / 2 * k2w, k3w = accel(th + h / 2 * k2t, k3t);
      const k4t = w + h * k3w, k4w = accel(th + h * k3t, k4t);
      p.th += h / 6 * (k1t + 2 * k2t + 2 * k3t + k4t); p.w += h / 6 * (k1w + 2 * k2w + 2 * k3w + k4w);
      if (p.th > Math.PI) p.th -= 2 * Math.PI; if (p.th < -Math.PI) p.th += 2 * Math.PI;
      if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - h);
    }
    p.t += dt; forces();
    hist.current.push({ t: p.t, th: p.th / RAD, w: p.w, G: p.F.G });
    while (hist.current.length && hist.current[0].t < p.t - 10) hist.current.shift();
  };

  const push = () => {
    const p = P.current; if (p.paused) { p.paused = false; setPaused(false); }
    p.pulse = 0.32; p.pulseDir = Math.abs(p.w) > 0.04 ? Math.sign(p.w) : p.th <= 0 ? 1 : -1;
  };
  const reset = (deg = ctl.th0) => { const p = P.current; p.th = deg * RAD; p.w = 0; p.pulse = 0; p.t = 0; hist.current = []; forces(); };
  const applyCtl = (c: typeof ctl) => { setCtl(c); Object.assign(P.current, { L: c.L, m: c.m, motor: c.motor, b: c.b, g: c.g, auto: c.auto }); };
  const preset = (k: Preset) => { const s = PRESETS[k]; applyCtl({ ...ctl, L: s.L, m: s.m, motor: s.motor, b: s.b, auto: s.motor > 0, th0: s.th }); reset(s.th); P.current.paused = false; setPaused(false); };

  // ---- Minijuego en primera persona ----
  const rings = () => [{ deg: 30, side: 1, on: true, pts: 200 }, { deg: 45, side: -1, on: true, pts: 350 }, { deg: 60, side: 1, on: true, pts: 500 }, { deg: 72, side: -1, on: true, pts: 800 }];
  const feedback = (t: string, col: string) => { const g = game.current; g.fb = t; g.fbCol = col; g.fbT = 1.2; };
  const startGame = () => {
    const g = game.current; Object.assign(g, { on: true, score: 0, combo: 1, time: 60, maxDeg: 0, rings: rings(), parts: [] });
    const p = P.current; p.th = 10 * RAD; p.w = 0; p.auto = false; p.paused = false; setPaused(false); hist.current = [];
    feedback('¡Empuja cuando pases por el centro!', '#38bdf8');
  };
  const povAction = () => {
    const g = game.current, p = P.current; if (!g.on) return;
    const now = performance.now(); if (now - g.cool < 280) return; g.cool = now;
    const d = Math.abs(p.th / RAD); p.pulseDir = Math.abs(p.w) > 0.03 ? Math.sign(p.w) : 1;
    const burst = (n: number) => { for (let i = 0; i < n; i++) g.parts.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .01, vy: (Math.random() - .5) * .01, life: 1 }); };
    if (d <= 10) { g.combo = Math.min(10, g.combo + 1); const pts = 150 * g.combo; g.score += pts; p.pulse = 0.38; p.w += p.pulseDir * 0.38; burst(22); feedback(`¡Impulso perfecto! +${pts} (×${g.combo})`, '#4ade80'); }
    else if (d <= 24) { const pts = 75 * g.combo; g.score += pts; p.pulse = 0.28; p.w += p.pulseDir * 0.22; burst(10); feedback(`¡Buen impulso! +${pts}`, '#fbbf24'); }
    else { g.combo = 1; p.pulse = 0.14; feedback('Muy arriba: impulsa en el centro', '#f87171'); }
  };
  const gameTick = (dt: number) => {
    const g = game.current, p = P.current; if (!g.on) return;
    g.time -= dt; const deg = p.th / RAD; g.maxDeg = Math.max(g.maxDeg, Math.abs(deg));
    let any = false;
    g.rings.forEach(r => { if (!r.on) return; any = true; if (Math.sign(deg) === r.side && Math.abs(Math.abs(deg) - r.deg) < 6.5) { r.on = false; const e = r.pts * g.combo; g.score += e; feedback(`¡Aro +${e}!`, '#fbbf24'); } });
    if (!any) g.rings = rings();
    // al pasar el límite estructural: pierde el combo y el freno de seguridad quita energía (una vez por cruce)
    if (Math.abs(deg) > LIMIT && !g.over) { g.over = true; g.combo = 1; feedback(`¡Cuidado! Pasaste el límite de ${LIMIT}°: freno de seguridad`, '#f87171'); p.w *= 0.7; }
    else if (Math.abs(deg) < LIMIT - 10) g.over = false;
    g.parts = g.parts.filter(q => (q.x += q.vx, q.y += q.vy, q.life -= dt * 1.8) > 0);
    if (g.fbT > 0) g.fbT -= dt;
    if (g.time <= 0) { g.on = false; g.best = Math.max(g.best, g.score); try { localStorage.setItem('leaf-barco-record', String(g.best)); } catch { /* nada */ } }
  };

  // ---- Dibujo: vista lateral ----
  const geom = useRef({ px: 0, py: 0, s: 1 });
  const arrow = (c: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, col: string, tx: string) => {
    const l = Math.hypot(dx, dy); if (l < 4) return;
    c.strokeStyle = c.fillStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.stroke();
    const a = Math.atan2(dy, dx); c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx - 10 * Math.cos(a - .4), y + dy - 10 * Math.sin(a - .4)); c.lineTo(x + dx - 10 * Math.cos(a + .4), y + dy - 10 * Math.sin(a + .4)); c.fill();
    c.font = '600 12px system-ui'; c.lineWidth = 3; c.strokeStyle = 'rgba(2,6,23,.85)'; c.strokeText(tx, x + dx + 5, y + dy); c.fillText(tx, x + dx + 5, y + dy);
  };
  const drawSim = (c: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    const p = P.current, s = (H * 0.74) / (p.L + 3), px = W / 2, py = H * 0.1, th = p.th; geom.current = { px, py, s };
    let gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0f1b3d'); gr.addColorStop(1, '#3b2559'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % W, (i * 53) % (H * .5), 1.5, 1.5);
    // rueda de la fortuna de fondo
    const fx = W * 0.13, fy = H * 0.42, fr = H * 0.2; c.strokeStyle = 'rgba(203,213,225,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(fx, fy, fr, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + tm * .2; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + fr * Math.cos(a), fy + fr * Math.sin(a)); c.stroke(); c.fillStyle = `hsla(${i * 45},90%,65%,.8)`; c.beginPath(); c.arc(fx + fr * Math.cos(a), fy + fr * Math.sin(a), 4, 0, 7); c.fill(); }
    c.fillStyle = '#1e3a2a'; c.fillRect(0, H * .9, W, H * .1);
    // arco de trayectoria y límites de ±75°
    c.setLineDash([5, 6]); c.strokeStyle = 'rgba(148,163,184,.45)'; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, p.L * s, Math.PI / 2 - 100 * RAD, Math.PI / 2 + 100 * RAD); c.stroke();
    c.strokeStyle = 'rgba(248,113,113,.75)'; [-1, 1].forEach(k => { const a = k * LIMIT * RAD; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (p.L + 1.5) * s * Math.sin(a), py + (p.L + 1.5) * s * Math.cos(a)); c.stroke(); });
    c.setLineDash([]); c.fillStyle = 'rgba(248,113,113,.9)'; c.font = '600 11px system-ui'; c.fillText(`límite ±${LIMIT}°`, px + (p.L + 1.2) * s * Math.sin(LIMIT * RAD) - 30, py + (p.L + 1.2) * s * Math.cos(LIMIT * RAD) + 14);
    // torre en «A»
    c.strokeStyle = '#8a5a35'; c.lineWidth = 8; c.beginPath(); c.moveTo(px - W * .14, H * .9); c.lineTo(px, py); c.lineTo(px + W * .14, H * .9); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(px - W * .07, H * .5); c.lineTo(px + W * .07, H * .5); c.stroke();
    // brazo y barco
    c.save(); c.translate(px, py); c.rotate(-th);
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(-1.6 * s, (p.L - .4) * s); c.moveTo(0, 0); c.lineTo(1.6 * s, (p.L - .4) * s); c.stroke();
    const L = p.L;
    c.fillStyle = '#b3541e'; c.beginPath(); c.moveTo(-4.4 * s, (L - 1.3) * s); c.quadraticCurveTo(-3.3 * s, (L + 1.3) * s, 0, (L + 1.3) * s); c.quadraticCurveTo(3.3 * s, (L + 1.3) * s, 4.4 * s, (L - 1.3) * s); c.lineTo(3.6 * s, (L - .5) * s); c.quadraticCurveTo(0, (L + .4) * s, -3.6 * s, (L - .5) * s); c.fill();
    c.fillStyle = '#f1c232'; [-1, 1].forEach(k => { c.beginPath(); c.arc(k * 4.4 * s, (L - 1.5) * s, .45 * s, 0, 7); c.fill(); });
    for (let i = -2; i <= 2; i++) { c.fillStyle = ['#f87171', '#60a5fa', '#fbbf24', '#34d399', '#c084fc'][i + 2]; c.beginPath(); c.arc(i * 1.15 * s, (L - .55) * s, .32 * s, 0, 7); c.fill(); c.fillStyle = '#fde68a'; c.beginPath(); c.arc(i * 1.15 * s, (L - 1.05) * s, .22 * s, 0, 7); c.fill(); }
    c.fillStyle = '#7a3a14'; c.fillRect(-3.5 * s, (L - .1) * s, 7 * s, .3 * s);
    c.restore();
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(px, py, 8, 0, 7); c.fill();
    // arco del ángulo θ
    c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 42, Math.PI / 2, Math.PI / 2 - th, th > 0); c.stroke();
    c.fillStyle = '#fde68a'; c.font = '700 13px system-ui'; c.fillText(`θ = ${(th / RAD).toFixed(0)}°`, px + 48, py + 30);
    // vectores sobre el centro de masa
    const sx = px + L * s * Math.sin(th), sy = py + L * s * Math.cos(th), k = 55 * vis.current.scale, mg = p.m * p.g, ux = Math.cos(th), uy = -Math.sin(th), V = vis.current.show;
    if (V.g) arrow(c, sx, sy, 0, k, '#60a5fa', 'm·g');
    if (V.t) arrow(c, sx, sy, -Math.sin(th) * p.F.T / mg * k, -Math.cos(th) * p.F.T / mg * k, '#4ade80', 'T');
    if (V.r) { const f = p.F.Ft / mg * k; arrow(c, sx, sy, ux * f, uy * f, '#c084fc', 'F_t'); }
    if (V.m) { const f = p.F.Fm / mg * k * 4; arrow(c, sx, sy, ux * f, uy * f, '#fbbf24', 'F_motor'); }
    if (V.f) { const f = p.F.Ff / mg * k * 4; arrow(c, sx, sy, ux * f, uy * f, '#f87171', 'F_fric'); }
    if (!p.dragging) { c.fillStyle = 'rgba(226,232,240,.75)'; c.font = '12px system-ui'; c.fillText('Arrastra el barco para soltarlo desde otro ángulo', 12, H - 12); }
  };

  // ---- Dibujo: primera persona ----
  const drawPov = (c: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    const p = P.current, g = game.current, pitch = Math.sin(p.th) * H * 0.62, roll = Math.sin(tm * 1.7) * .025 + p.w * .02, sh = Math.min(4, Math.abs(p.w) * 1.4);
    c.save(); c.translate(W / 2 + (Math.random() - .5) * sh, H / 2 + (Math.random() - .5) * sh); c.rotate(roll);
    const hy = pitch;
    let gr = c.createLinearGradient(0, -H * 1.5, 0, hy); gr.addColorStop(0, '#020617'); gr.addColorStop(.6, '#0f172a'); gr.addColorStop(1, '#4a1d5c'); c.fillStyle = gr; c.fillRect(-W, -H * 2, W * 2, H * 2 + hy);
    c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + .5 * Math.abs(Math.sin(tm + i)); c.fillRect(((i * 131) % (W * 2)) - W, hy - 20 - ((i * 71) % (H * 1.6)), 2, 2); } c.globalAlpha = 1;
    gr = c.createLinearGradient(0, hy, 0, hy + H); gr.addColorStop(0, '#2b3a2e'); gr.addColorStop(1, '#0f1a12'); c.fillStyle = gr; c.fillRect(-W, hy, W * 2, H * 2);
    c.strokeStyle = 'rgba(251,191,36,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-W, hy); c.lineTo(W, hy); c.stroke();
    // rueda de la fortuna y carpas en el horizonte
    const fx = -W * .28, fy = hy - H * .16, fr = H * .14; c.strokeStyle = 'rgba(226,232,240,.7)'; c.beginPath(); c.arc(fx, fy, fr, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + tm * .3; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + fr * Math.cos(a), fy + fr * Math.sin(a)); c.stroke(); c.fillStyle = `hsl(${i * 45},90%,60%)`; c.beginPath(); c.arc(fx + fr * Math.cos(a), fy + fr * Math.sin(a), 5, 0, 7); c.fill(); }
    [[.2, '#d94f4f'], [.36, '#4f9bd9'], [.5, '#e8b84a']].forEach(([x, col]) => { const cx = W * (x as number); c.fillStyle = col as string; c.fillRect(cx - 30, hy - 26, 60, 26); c.beginPath(); c.moveTo(cx - 36, hy - 26); c.lineTo(cx, hy - 52); c.lineTo(cx + 36, hy - 26); c.fill(); });
    // aros del minijuego: aparecen a la altura de su ángulo
    if (g.on) g.rings.forEach(r => {
      if (!r.on) return;
      const dy = Math.sin(p.th) * H * .62 - Math.sin(r.side * r.deg * RAD) * H * .62, x = r.side * W * .2, y = dy - H * .05;
      c.save(); c.translate(x, y); c.strokeStyle = '#fde047'; c.shadowColor = '#fde047'; c.shadowBlur = 20; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 26 + 3 * Math.sin(tm * 4), 0, 7); c.stroke();
      c.shadowBlur = 0; c.fillStyle = '#fef9c3'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.fillText(`${r.deg}° ${r.side > 0 ? '→' : '←'}`, 0, 5); c.restore();
    });
    c.restore();
    // partículas
    g.parts.forEach(q => { c.fillStyle = `rgba(253,224,71,${q.life})`; c.fillRect(q.x * W, q.y * H, 3, 3); });
    // proa del barco en primer plano
    c.fillStyle = '#5b2a10'; c.beginPath(); c.moveTo(0, H); c.quadraticCurveTo(W / 2, H * .78, W, H); c.fill();
    c.fillStyle = '#e8b99a'; [W * .3, W * .7].forEach(x => { c.beginPath(); c.arc(x, H * .93, H * .035, 0, 7); c.fill(); });
    // viñeta por fuerza G
    const G = p.F.G, dark = Math.max(0, Math.min(.85, (G - 1.15) * .9)), vg = c.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .95);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${dark})`); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    if (G < .6) { c.fillStyle = `rgba(255,255,255,${Math.min(.3, (.6 - G) * .8)})`; c.fillRect(0, 0, W, H); }
    // medidor de G
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(W - 22, H * .2, 10, H * .5); const gy = H * .7 - Math.max(0, Math.min(2.5, G)) / 2.5 * H * .5;
    c.fillStyle = G > 1.6 ? '#ef4444' : G < .6 ? '#60a5fa' : '#4ade80'; c.fillRect(W - 22, gy, 10, H * .7 - gy);
    // retroalimentación
    if (g.fbT > 0) { c.globalAlpha = Math.min(1, g.fbT * 2); c.font = '800 16px system-ui'; c.textAlign = 'center'; const tw = c.measureText(g.fb).width; c.fillStyle = 'rgba(2,6,23,.85)'; c.fillRect(W / 2 - tw / 2 - 14, H * .16 - 20, tw + 28, 30); c.fillStyle = g.fbCol; c.fillText(g.fb, W / 2, H * .16); c.textAlign = 'start'; c.globalAlpha = 1; }
  };

  const drawPlot = (c: CanvasRenderingContext2D, W: number, H: number) => {
    const k = vis.current.plot, h = hist.current;
    c.fillStyle = '#0b1220'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1e293b'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
    const val = (q: typeof h[number]) => k === 'th' ? q.th : k === 'w' ? q.w : q.G;
    const mx = k === 'th' ? 100 : k === 'w' ? Math.max(1, ...h.map(q => Math.abs(q.w))) : 3.5;
    c.strokeStyle = k === 'th' ? '#fb923c' : k === 'w' ? '#4ade80' : '#60a5fa'; c.lineWidth = 2; c.beginPath();
    const t0 = h.length ? h[h.length - 1].t - 10 : 0;
    h.forEach((q, i) => { const x = ((q.t - t0) / 10) * W, y = k === 'G' ? H - (val(q) / mx) * H * .9 : H / 2 - (val(q) / mx) * H * .45; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    if (k === 'th') { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(248,113,113,.6)'; [LIMIT, -LIMIT].forEach(d => { const y = H / 2 - (d / mx) * H * .45; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }); c.setLineDash([]); }
    c.fillStyle = '#94a3b8'; c.font = '11px system-ui'; c.fillText(k === 'th' ? 'θ(t) en grados · líneas rojas: límite ±75°' : k === 'w' ? `ω(t) · máx ${mx.toFixed(2)} rad/s` : 'Fuerza G(t) · 0 a 3.5 G', 8, 14);
  };

  // ---- Bucle principal ----
  useEffect(() => {
    try { game.current.best = Number(localStorage.getItem('leaf-barco-record')) || 0; } catch { /* nada */ }
    forces();
    let raf = 0, last = performance.now(), lastUi = 0;
    const fit = (cv: HTMLCanvasElement | null) => {
      if (!cv) return null; const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      const c = cv.getContext('2d')!; c.setTransform(d, 0, 0, d, 0, 0); return { c, W, H };
    };
    const loop = (n: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (n - last) / 1000); last = n;
      step(dt); if (modeRef.current === 'pov') gameTick(dt);
      const tm = n / 1000;
      if (modeRef.current === 'sim') { const a = fit(simRef.current); if (a) drawSim(a.c, a.W, a.H, tm); }
      else { const a = fit(povRef.current); if (a) drawPov(a.c, a.W, a.H, tm); }
      const b = fit(plotRef.current); if (b) drawPlot(b.c, b.W, b.H);
      if (n - lastUi > 120) {
        lastUi = n; const p = P.current, g = game.current;
        setRead(r => ({ ...p.F, th: p.th / RAD, w: p.w, a: p.a, v: Math.abs(p.w) * p.L, h: p.L * (1 - Math.cos(p.th)), maxDeg: Math.max(r.maxDeg * 0.995, Math.abs(p.th / RAD)) }));
        setHud({ on: g.on, score: g.score, best: g.best, combo: g.combo, time: Math.max(0, g.time), maxDeg: g.maxDeg, ended: !g.on && g.time <= 0 });
      }
    };
    raf = requestAnimationFrame(loop);
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target as HTMLElement)?.closest?.('input,select,textarea')) return;
      // Espacio siempre empuja (aunque el foco esté en un botón del simulador)
      if (!(e.target as HTMLElement)?.closest?.('[data-sim="barco"]') && (e.target as HTMLElement) !== document.body) return;
      e.preventDefault(); if (modeRef.current === 'pov') povAction(); else push();
    };
    addEventListener('keydown', key);
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrastrar el barco (vista lateral)
  const angleAt = (e: React.PointerEvent) => { const r = simRef.current!.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - geom.current.px, e.clientY - r.top - geom.current.py); };
  const onDown = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); const p = P.current; p.dragging = true; p.w = 0; p.th = angleAt(e); };
  const onMove = (e: React.PointerEvent) => { const p = P.current; if (!p.dragging) return; p.th = angleAt(e); p.w = 0; };
  const onUp = () => { P.current.dragging = false; hist.current = []; };

  // Diagnóstico (versión anterior, ahora con la física real)
  const w0 = Math.sqrt(ctl.g / ctl.L), zeta = (ctl.b / ctl.m) / (2 * w0), period = 2 * Math.PI * Math.sqrt(ctl.L / ctl.g);
  const diag = read.maxDeg > LIMIT
    ? { bad: true, title: `¡Peligro estructural! El barco pasó de ±${LIMIT}°`, detail: 'Con ese ángulo el barco golpearía la torre en «A». Baja la potencia del motor o aumenta la fricción.' }
    : zeta >= 1
      ? { bad: true, title: `Sistema sobreamortiguado (ζ = ${zeta.toFixed(2)} ≥ 1)`, detail: 'La fricción disipa la energía tan rápido que el barco regresa al centro sin oscilar.' }
      : read.maxDeg < 2 && !ctl.auto && Math.abs(read.w) < 0.02
        ? { bad: true, title: 'El barco no oscila (θ ≈ 0°)', detail: 'Sin ángulo inicial la fuerza restauradora F_t = −m·g·senθ es cero. Arrastra el barco o da un empujón.' }
        : read.G > 3
          ? { bad: true, title: `Fuerza G muy alta (${read.G.toFixed(1)} G)`, detail: 'En el valle el pasajero siente más de 3 veces su peso. Reduce la amplitud.' }
          : zeta >= 0.25 ? { bad: false, title: `Frenado fuerte (ζ = ${zeta.toFixed(2)})`, detail: 'La fricción quita mucha energía en cada vaivén: la amplitud baja rápido hasta detenerse. Así funciona el freno de emergencia.' }
          : { bad: false, title: 'Oscilación estable', detail: `Periodo teórico T = 2π·√(L/g) = ${period.toFixed(2)} s · amortiguamiento ζ = ${zeta.toFixed(2)}.` };

  const btn = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer';
  const slider = (label: string, val: string, input: React.ReactNode) => <label className="block text-xs"><span className="flex justify-between text-slate-300"><span>{label}</span><b className="font-mono text-amber-300">{val}</b></span>{input}</label>;
  const range = 'mt-1 w-full h-2 accent-amber-500 cursor-pointer';
  const vx = read.v * Math.cos(read.th * RAD) * Math.sign(read.w || 1), vy = read.v * Math.sin(read.th * RAD) * Math.sign(read.w || 1);

  return <div data-sim="barco" className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-xl">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-xs">
      <span className="font-display text-sm font-bold text-white">⛵ Equipo 3 · El Barco de Vaivén — péndulo físico</span>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Modo del simulador">
        <button role="tab" aria-selected={mode === 'sim'} onClick={() => { setMode('sim'); game.current.on = false; P.current.auto = ctl.auto; }} className={`${btn} ${mode === 'sim' ? 'border-sky-400 bg-sky-500 text-slate-950' : 'border-slate-700 text-slate-300'}`}><Eye size={14} /> Laboratorio</button>
        <button role="tab" aria-selected={mode === 'pov'} onClick={() => { setMode('pov'); if (!game.current.on) startGame(); }} className={`${btn} ${mode === 'pov' ? 'border-amber-400 bg-amber-500 text-slate-950' : 'border-slate-700 text-slate-300'}`}><Gamepad2 size={14} /> Primera persona (minijuego)</button>
        <button onClick={() => setGuide(g => !g)} aria-expanded={guide} className={`${btn} border-slate-700 text-slate-300`}><BookOpen size={14} /> Guía</button>
      </div>
    </div>

    {guide && <div className="space-y-2 border-b border-slate-800 bg-slate-900/70 px-5 py-4 text-sm leading-relaxed text-slate-200">
      <p><b className="text-amber-300">Péndulo físico.</b> El barco cuelga de un brazo de largo L. La componente del peso a lo largo del arco, F_t = −m·g·senθ, siempre lo regresa al centro; para ángulos pequeños el periodo es T = 2π·√(L/g) y no depende de la masa.</p>
      <p><b className="text-amber-300">Tensión y fuerza G.</b> El brazo tira hacia el pivote con T = m·g·cosθ + m·L·ω². En el valle T es máxima (sientes más peso); en los extremos, mínima (casi flotas).</p>
      <p><b className="text-amber-300">Energía.</b> El motor da impulso cerca del valle y la fricción con el aire (F = −b·L·ω) la quita. Si ζ = (b/m)/(2·√(g/L)) ≥ 1, el sistema está sobreamortiguado y ya no oscila.</p>
      <p><b className="text-amber-300">Minijuego.</b> Empuja (Espacio, tocar la pantalla o el botón) cuando pases por el centro para ganar altura y atravesar los aros, sin pasar del límite de ±75°.</p>
    </div>}

    <div className={`flex items-start gap-2 border-b px-4 py-2.5 text-xs ${diag.bad ? 'border-rose-500/40 bg-rose-950/80 text-rose-200' : 'border-slate-800 bg-emerald-950/40 text-emerald-200'}`} aria-live="polite">
      {diag.bad ? <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-400" /> : <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-400" />}
      <div><b className="block">{diag.title}</b><span className="opacity-90">{diag.detail}</span></div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12">
      <div className="space-y-3 border-b border-slate-800 p-3 sm:p-4 lg:col-span-8 lg:border-b-0 lg:border-r">
        <div className="relative overflow-hidden rounded-xl border border-slate-800">
          {mode === 'sim'
            ? <canvas ref={simRef} className="block aspect-[16/10] w-full cursor-grab touch-none active:cursor-grabbing" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-label="Vista lateral del barco; arrástralo para cambiar el ángulo" />
            : <canvas ref={povRef} className="block aspect-[16/10] w-full touch-none" onPointerDown={() => povAction()} aria-label="Vista en primera persona desde la proa del barco" />}
          {mode === 'pov' && <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-950/80 px-3 py-2 font-mono text-xs leading-5">
            <div>Puntos <b className="text-amber-300">{hud.score}</b> · Récord {hud.best}</div>
            <div>Combo ×{hud.combo} · ⏱ {hud.time.toFixed(0)} s</div>
            <div>θ {read.th.toFixed(0)}° · máx {hud.maxDeg.toFixed(0)}° · {read.G.toFixed(2)} G</div>
          </div>}
          {mode === 'pov' && hud.ended && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80 p-4 text-center">
            <b className="font-display text-2xl text-amber-300">¡Se acabó la vuelta!</b>
            <span>Puntos: <b>{hud.score}</b> · Récord: <b>{hud.best}</b> · Ángulo máximo: <b>{hud.maxDeg.toFixed(0)}°</b></span>
            <div className="flex gap-2"><button onClick={startGame} className={`${btn} border-amber-400 bg-amber-500 text-slate-950`}>Jugar otra vez</button><button onClick={() => { setMode('sim'); P.current.auto = ctl.auto; }} className={`${btn} border-slate-600 text-slate-200`}>Volver al laboratorio</button></div>
          </div>}
        </div>
        {mode === 'pov' && <div className="flex flex-wrap items-center gap-3">
          <button onClick={povAction} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 font-bold text-slate-950"><Zap size={18} /> Empujar (Espacio)</button>
          <div className="min-w-48 flex-1 text-xs text-slate-300">
            <span>Momento para empujar</span>
            <div className="relative mt-1 h-3 rounded-full" style={{ background: 'linear-gradient(90deg,#7f1d1d,#b45309 30%,#15803d 45%,#15803d 55%,#b45309 70%,#7f1d1d)' }}>
              <span className="absolute -top-1 h-5 w-1.5 rounded bg-white" style={{ left: `${((Math.max(-60, Math.min(60, read.th)) + 60) / 120) * 100}%` }} />
            </div>
          </div>
        </div>}
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-bold uppercase text-slate-400">Gráfica en vivo (10 s)</span>
            <div className="flex gap-1">{([['th', 'θ(t)'], ['w', 'ω(t)'], ['G', 'G(t)']] as const).map(([k, l]) => <button key={k} onClick={() => { setPlot(k); vis.current.plot = k; }} aria-pressed={plot === k} className={`rounded-md border px-2 py-1 ${plot === k ? 'border-sky-400 bg-sky-500/20 text-sky-200' : 'border-slate-700 text-slate-400'}`}>{l}</button>)}</div></div>
          <canvas ref={plotRef} className="block h-28 w-full rounded-lg border border-slate-800" aria-label="Gráfica en el tiempo" />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 font-mono text-[11px]">
          <span className="font-bold uppercase text-slate-400">Plano cartesiano:</span>
          <span><b className="text-emerald-400">v⃗</b> = ({vx.toFixed(1)} î, {vy.toFixed(1)} ĵ) m/s</span>
          <span><b className="text-purple-300">F⃗_t</b> = ({(read.Ft * Math.cos(read.th * RAD)).toFixed(0)} î, {(read.Ft * Math.sin(read.th * RAD)).toFixed(0)} ĵ) N</span>
          <span><b className="text-sky-300">F⃗_g</b> = (0 î, −{read.Fg.toFixed(0)} ĵ) N</span>
        </div>
      </div>

      <div className="space-y-4 bg-slate-900/90 p-4 text-xs lg:col-span-4">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { const p = P.current; p.paused = !p.paused; setPaused(p.paused); }} className={`${btn} border-emerald-500 bg-emerald-500 text-slate-950`}>{paused ? <Play size={14} /> : <Pause size={14} />}{paused ? 'Reanudar' : 'Pausar'}</button>
          <button onClick={() => reset()} className={`${btn} border-slate-700 text-slate-200`}><RotateCcw size={14} /> Reiniciar</button>
          <button onClick={push} className={`${btn} border-amber-400 text-amber-200`}><Zap size={14} /> Empujón</button>
        </div>
        <div>
          <span className="mb-1.5 block font-bold uppercase text-slate-400">Escenarios</span>
          <div className="grid grid-cols-2 gap-1.5">{(Object.keys(PRESETS) as Preset[]).map(k => <button key={k} onClick={() => preset(k)} className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-2 font-semibold text-slate-200 hover:border-amber-400">{PRESETS[k].label}</button>)}</div>
        </div>
        <div className="space-y-2.5">
          <span className="block font-bold uppercase text-slate-400">Parámetros</span>
          {slider('Ángulo de salida θ₀', `${ctl.th0}°`, <input type="range" className={range} min={0} max={80} step={1} value={ctl.th0} onChange={e => { const v = +e.target.value; setCtl({ ...ctl, th0: v }); reset(v); }} />)}
          {slider('Longitud del brazo L', `${ctl.L.toFixed(1)} m`, <input type="range" className={range} min={6} max={20} step={.5} value={ctl.L} onChange={e => applyCtl({ ...ctl, L: +e.target.value })} />)}
          {slider('Masa con pasajeros m', `${ctl.m} kg`, <input type="range" className={range} min={500} max={4000} step={50} value={ctl.m} onChange={e => applyCtl({ ...ctl, m: +e.target.value })} />)}
          {slider('Fricción / aire b', `${ctl.b} N·s/m`, <input type="range" className={range} min={0} max={1200} step={10} value={ctl.b} onChange={e => applyCtl({ ...ctl, b: +e.target.value })} />)}
          {slider('Potencia del motor', `${ctl.motor} N`, <input type="range" className={range} min={0} max={15000} step={100} value={ctl.motor} onChange={e => applyCtl({ ...ctl, motor: +e.target.value })} />)}
          <label className="block text-xs text-slate-300">Gravedad
            <select className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-2" value={ctl.g} onChange={e => applyCtl({ ...ctl, g: +e.target.value })}>
              <option value={9.81}>Tierra · 9.81 m/s²</option><option value={1.62}>Luna · 1.62 m/s²</option><option value={3.71}>Marte · 3.71 m/s²</option><option value={24.79}>Júpiter · 24.79 m/s²</option>
            </select></label>
          <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={ctl.auto} onChange={e => applyCtl({ ...ctl, auto: e.target.checked })} className="h-4 w-4 accent-emerald-500" /> Motor asistido (empuja cerca del valle)</label>
        </div>
        <div className="space-y-1.5">
          <span className="block font-bold uppercase text-slate-400">Vectores</span>
          {VEC.map(v => <label key={v.k} className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={show[v.k]} onChange={e => { const s = { ...show, [v.k]: e.target.checked }; setShow(s); vis.current.show = s; }} className="h-4 w-4" /><i className="inline-block h-3 w-3 rounded" style={{ background: v.color }} />{v.label}</label>)}
          {slider('Escala de las flechas', `${scale.toFixed(1)}×`, <input type="range" className={range} min={.3} max={2.5} step={.1} value={scale} onChange={e => { setScale(+e.target.value); vis.current.scale = +e.target.value; }} />)}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px]">
          {([['Ángulo θ', `${read.th.toFixed(1)}°`], ['Vel. angular ω', `${read.w.toFixed(2)} rad/s`], ['Acel. angular α', `${read.a.toFixed(2)} rad/s²`], ['Velocidad v', `${read.v.toFixed(1)} m/s`], ['Altura', `${read.h.toFixed(1)} m`], ['Tensión T', `${(read.T / 1000).toFixed(1)} kN`], ['Restauradora', `${(read.Ft / 1000).toFixed(1)} kN`], ['Motor', `${(read.Fm / 1000).toFixed(1)} kN`], ['Fricción', `${(read.Ff / 1000).toFixed(2)} kN`], ['Peso m·g', `${(read.Fg / 1000).toFixed(1)} kN`], ['Fuerza G', `${read.G.toFixed(2)} G`], ['Periodo teórico', `${period.toFixed(2)} s`]] as const).map(([k, v]) =>
            <div key={k} className="flex justify-between gap-2 border-b border-dotted border-slate-800"><span className="text-slate-400">{k}</span><b className="text-white">{v}</b></div>)}
        </div>
      </div>
    </div>
  </div>;
};

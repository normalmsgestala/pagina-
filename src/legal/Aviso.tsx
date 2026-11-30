// Aviso de Privacidad (integral y simplificado), Términos de Uso y enlaces legales del pie de página.
// Base: LFPDPPP publicada en el DOF el 20-03-2025 (arts. 7, 15, 16, 31, 35 y 36). Autoridad: Secretaría Anticorrupción y Buen Gobierno.
// Lo marcado como <Pendiente> son datos que todavía debe definir el responsable.
import React from 'react';
import { SiteHeader, SiteFooter, Breadcrumb } from '../components/SiteHeader';
import { reopenCookieBanner } from './consent';

export const AVISO = {
  fecha: '30 de noviembre de 2026',
  responsable: 'Generación LEAF 2026–2030',
  coordinador: 'Carlos Ismael Estala Coronado',
  encargado: 'Saúl Julián Gonzalez Antonio',
  correo: 'campusleaf.com.mx@gmail.com',
  domicilio: 'Escuela Normal Superior «Profesor Moisés Sáenz Garza», Venustiano Carranza 202 esq. Ruperto Martínez, Centro, C. P. 64000, Monterrey, Nuevo León',
  url: 'https://campusleaf.com.mx/aviso-de-privacidad',
};

/** Marca visible de un dato que falta definir. */
const Pendiente = ({ children }: { children: React.ReactNode }) => <mark className="rounded bg-[#FDF0D5] px-1 font-semibold text-[#8A5A00]">[PENDIENTE: {children}]</mark>;
const Mail = () => <a href={`mailto:${AVISO.correo}`} className="font-semibold text-[#17623F] underline">{AVISO.correo}</a>;

// ───────────── Pie de página: Aviso de Privacidad · Términos de Uso · Cookies · Contacto de datos ─────────────
export function LegalLinks({ className = '' }: { className?: string }) {
  return <nav aria-label="Información legal" className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${className}`}>
    <a href="/aviso-de-privacidad" className="font-semibold hover:text-[#17623F] hover:underline">Aviso de Privacidad</a><span aria-hidden="true">·</span>
    <a href="/terminos" className="font-semibold hover:text-[#17623F] hover:underline">Términos de Uso</a><span aria-hidden="true">·</span>
    <a href="/aviso-de-privacidad#cookies" className="font-semibold hover:text-[#17623F] hover:underline">Cookies</a><span aria-hidden="true">·</span>
    <span>Contacto de datos: <a href={`mailto:${AVISO.correo}`} className="font-semibold hover:text-[#17623F] hover:underline">{AVISO.correo}</a></span>
  </nav>;
}

// ───────────── Aviso simplificado (junto a los formularios de registro e inicio de sesión) ─────────────
export function AvisoSimplificado({ datos, className = '' }: { datos: 'campus' | 'modulos'; className?: string }) {
  const lista = datos === 'campus'
    ? 'nombre completo, usuario, contraseña (guardada cifrada), rol y equipo, lo que publicas o subes y el registro de tus inicios de sesión y acciones'
    : 'nombre completo, correo electrónico, contraseña (guardada cifrada), edad, escuela, ciudad, estado, si eres alumno o docente, tus respuestas, fotos de tus trabajos y tu avance';
  return <div className={`rounded-xl border border-[#DDE3DC] bg-[#F7F9F6] p-3 text-xs leading-relaxed text-[#3E4C59] ${className}`}>
    <p><strong className="text-[#1F2933]">Aviso de privacidad simplificado.</strong> La {AVISO.responsable} ({AVISO.domicilio}) es responsable de tus datos personales.</p>
    <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
      <li><strong>Datos que tratamos:</strong> {lista}. No pedimos datos sensibles ni bancarios.</li>
      <li><strong>Para qué:</strong> crear y gestionar tu cuenta, darte acceso a las lecciones y módulos, guardar tu avance y atender tus solicitudes. Solo con tu permiso por escrito publicamos tu nombre, foto o voz junto a tus proyectos; con tu permiso también te enviamos avisos del grupo.</li>
      <li><strong>Cómo limitar su uso o divulgación y ejercer tus derechos ARCO:</strong> escribe a {AVISO.correo}.</li>
    </ul>
    <p className="mt-1.5">Consulta el Aviso de Privacidad integral en <a href="/aviso-de-privacidad" target="_blank" rel="noopener" className="font-semibold text-[#17623F] underline">{AVISO.url}</a></p>
  </div>;
}

// ───────────── Componentes de página ─────────────
function LegalShell({ here, title, children }: { here: string; title: string; children: React.ReactNode }) {
  return <div className="flex min-h-screen flex-col bg-[#F3F5F2] text-[#1F2933]">
    <SiteHeader />
    <main id="contenido" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumb here={here} />
      <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-[#17623F]">{title}</h1>
      <div className="legal mt-6 space-y-8 rounded-2xl border border-[#DDE3DC] bg-white p-5 leading-relaxed sm:p-8">{children}</div>
    </main>
    <SiteFooter />
  </div>;
}
const S = ({ id, n, title, children }: { id?: string; n?: string; title: string; children: React.ReactNode }) =>
  <section id={id} aria-labelledby={(id || title) + '-h'} className="scroll-mt-24 space-y-3">
    <h2 id={(id || title) + '-h'} className="font-display text-2xl font-bold">{n ? `${n}. ` : ''}{title}</h2>
    {children}
  </section>;
const UL = ({ children }: { children: React.ReactNode }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;

export function AvisoPage() {
  return <LegalShell here="Aviso de Privacidad" title="Aviso de Privacidad integral">
    <p>Este aviso explica qué datos personales tratamos en <strong>Campus LEAF</strong> (campusleaf.com.mx), para qué, con quién los compartimos y cómo puedes ejercer tus derechos. Se emite conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, publicada en el Diario Oficial de la Federación el 20 de marzo de 2025 (en adelante, «la Ley»).</p>
    <p>Campus LEAF es el campus digital de la Generación LEAF 2026–2030 de la Licenciatura en Enseñanza y Aprendizaje de la Física. Es un proyecto gratuito y educativo de un grupo de estudiantes: no vende nada, no cobra y no tiene publicidad.</p>

    <S n="1" title="Quién es responsable de tus datos">
      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[13rem_1fr]">
        <dt className="font-semibold">Responsable</dt><dd>{AVISO.responsable}</dd>
        <dt className="font-semibold">Coordinador</dt><dd>{AVISO.coordinador}</dd>
        <dt className="font-semibold">Encargado de datos personales</dt><dd>{AVISO.encargado} (atiende las solicitudes de privacidad y derechos ARCO)</dd>
        <dt className="font-semibold">Correo de privacidad y ARCO</dt><dd><Mail /></dd>
        <dt className="font-semibold">Domicilio para notificaciones</dt><dd>{AVISO.domicilio}</dd>
      </dl>
    </S>

    <S n="2" title="Qué datos personales tratamos">
      <p>Solo tratamos los datos que la página realmente pide o guarda:</p>
      <UL>
        <li><strong>Cuenta del campus</strong> (compañeros de la generación; la crea el administrador): nombre completo, nombre de usuario, contraseña, rol (por ejemplo, editor o capitán) y equipo.</li>
        <li><strong>Cuenta de Módulos de aprendizaje</strong> (la crea cada persona): nombre completo, correo electrónico, contraseña, edad, escuela de procedencia, ciudad o municipio, estado y si eres alumno, docente u otro.</li>
        <li><strong>Lo que tú subes o escribes:</strong> artículos, episodios de podcast, documentos, fuentes, evidencias, archivos del repositorio, fechas del calendario, respuestas a las fichas, fotos de tus fichas o trabajos y el enlace a tu video final.</li>
        <li><strong>Tu avance:</strong> sesiones terminadas, resultados de los repasos, retos del Parque y constancias (con tu nombre, el módulo, la fecha y un folio).</li>
        <li><strong>Registro de actividad:</strong> inicios de sesión y acciones dentro del campus (por ejemplo, «subió un archivo»), con fecha y hora, para la seguridad del sitio y el seguimiento del grupo.</li>
        <li><strong>Datos técnicos:</strong> la página no guarda tu dirección IP en su base de datos. El proveedor de alojamiento (Cloudflare) sí procesa la IP y datos del navegador para entregar la página y protegerla de ataques.</li>
      </UL>
      <p>Las contraseñas nunca se guardan en texto: se guardan cifradas con una función de un solo sentido (PBKDF2), así que nadie del grupo puede leerlas.</p>
      <p><strong>No tratamos datos sensibles</strong> (salud, creencias religiosas, filosóficas o morales, opiniones políticas, afiliación sindical, preferencia sexual, origen étnico o racial, datos biométricos), <strong>ni datos financieros o bancarios</strong>, y no pedimos fecha de nacimiento. Si en un podcast, artículo o archivo alguien revela un dato sensible, <strong>no se publica sin su consentimiento expreso y por escrito</strong>. Te pedimos que en las fotos de tus trabajos no aparezcan rostros ni datos de otras personas.</p>
    </S>

    <S n="3" title="Para qué usamos tus datos">
      <p><strong>Finalidades necesarias</strong> (sin ellas no podemos darte el servicio):</p>
      <UL>
        <li>Crear y gestionar tu cuenta y permitirte iniciar sesión.</li>
        <li>Darte acceso a las lecciones, al Parque y a los módulos, y guardar tu avance, tus respuestas y tus entregas.</li>
        <li>Que los docentes y capitanes revisen tus entregas y publicaciones, y emitir tus constancias. Cualquier persona que tenga el folio de una constancia puede comprobar que es válida; al hacerlo ve tu nombre, el módulo y la fecha.</li>
        <li>Revisar artículos con la rúbrica de arbitraje y ofrecerte ayuda de redacción. Para eso, el texto que escribes se procesa con un modelo de inteligencia artificial del mismo proveedor de alojamiento (Cloudflare Workers AI).</li>
        <li>Cuidar la seguridad del sitio y evitar abusos (registro de actividad).</li>
        <li>Atender tus solicitudes de derechos ARCO y cumplir obligaciones legales.</li>
      </UL>
      <p><strong>Finalidades que requieren tu consentimiento</strong> (puedes negarte y seguirás teniendo tu cuenta):</p>
      <UL>
        <li>Publicar en la página tus proyectos, artículos y podcast con tu nombre, foto o voz. Esto solo se hace si lo autorizas <strong>por escrito</strong>.</li>
        <li>Enviarte avisos del grupo (fechas, foros, entregas) por correo electrónico.</li>
      </UL>
      <p>Si no quieres que tus datos se usen para estas dos finalidades, escríbenos a <Mail /> en cualquier momento.</p>
    </S>

    <S n="4" title="Con quién compartimos tus datos">
      <p>No vendemos ni rentamos tus datos. Para que la página funcione intervienen estos terceros, todos fuera de México:</p>
      <div className="overflow-x-auto rounded-xl border border-[#DDE3DC]">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-[#F3F5F2] text-xs uppercase tracking-wide text-[#3E4C59]"><tr><th className="p-3">Tercero</th><th className="p-3">Qué recibe y para qué</th><th className="p-3">País</th><th className="p-3">Tipo</th></tr></thead>
          <tbody className="align-top">
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Cloudflare, Inc.</td><td className="p-3">Aloja la página, la base de datos y los archivos, y ejecuta la IA de la rúbrica. Trata tus datos solo para darnos ese servicio.</td><td className="p-3">Estados Unidos (servidores en varios países)</td><td className="p-3">Encargado (actúa por nuestra cuenta)</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">GitHub (Microsoft Corporation)</td><td className="p-3">Guarda el código de la página y el texto de los artículos ya publicados, que incluye el nombre de sus autores. No recibe datos de las cuentas.</td><td className="p-3">Estados Unidos</td><td className="p-3">Encargado</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Google LLC · YouTube</td><td className="p-3">Si cargas un video incrustado, YouTube recibe tu IP y datos del dispositivo y puede usar cookies. Google los usa también <strong>para sus propios fines</strong>, según su propio aviso de privacidad.</td><td className="p-3">Estados Unidos</td><td className="p-3">Tercero con fines propios (solo si aceptas)</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Google LLC · Google Fonts</td><td className="p-3">Tu navegador le pide las tipografías de la página, por lo que Google recibe tu IP y datos del navegador. Google puede usarlos según su propio aviso.</td><td className="p-3">Estados Unidos</td><td className="p-3">Tercero con fines propios</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Google LLC · Gmail</td><td className="p-3">Recibe los correos que nos envías a la dirección de privacidad.</td><td className="p-3">Estados Unidos</td><td className="p-3">Encargado</td></tr>
          </tbody>
        </table>
      </div>
      <p>Lo que se publica con tu autorización queda visible para cualquier persona en internet. También podríamos entregar datos a una autoridad cuando una ley o una orden judicial lo exija, que es uno de los casos en que la Ley (art. 36) no pide tu consentimiento.</p>
      <p><strong>Tu consentimiento para las transferencias:</strong> no compartimos tus datos con terceros para que los usen por su cuenta, salvo con Google cuando tú decides cargar un video de YouTube. Al elegir «Aceptar videos de YouTube» en el banner de cookies, o «Cargar este video», aceptas esa transferencia. Si eliges «Solo necesarias», los videos no se cargan y Google no recibe nada por ellos.</p>
    </S>

    <S n="5" title="Cómo limitar el uso o la divulgación de tus datos">
      <UL>
        <li>No autorices la publicación de tu nombre, foto o voz, o retira esa autorización escribiendo a <Mail />.</li>
        <li>Pide que no te enviemos avisos del grupo; te pondremos en nuestra lista interna de personas que no quieren recibirlos.</li>
        <li>Elige «Solo necesarias» en el banner de cookies para que no se carguen los videos de YouTube.</li>
        <li>No subas datos de otras personas ni datos sensibles en tus archivos, fotos o textos.</li>
        <li>Cierra tu sesión al usar computadoras compartidas.</li>
      </UL>
    </S>

    <S n="6" title="Cómo ejercer tus derechos ARCO">
      <p>Tienes derecho a <strong>Acceder</strong> a tus datos, <strong>Rectificarlos</strong> si están mal o incompletos, <strong>Cancelarlos</strong> (pedir que los borremos) y <strong>Oponerte</strong> a que se usen para una finalidad.</p>
      <p><strong>Cómo pedirlo:</strong> manda un correo a <Mail />, dirigido a {AVISO.encargado}, encargado de datos personales, con el asunto «Solicitud ARCO» e incluye:</p>
      <UL>
        <li>Tu nombre completo y tu usuario o el correo de tu cuenta.</li>
        <li>Un documento que acredite tu identidad o, si lo pide alguien por ti, la de tu representante y el documento que lo autoriza. Si eres menor de edad, lo hace tu madre, padre o tutor.</li>
        <li>Qué derecho quieres ejercer y sobre qué datos, explicado con claridad.</li>
        <li>Para rectificar, el dato correcto y, si aplica, el documento que lo respalde.</li>
      </UL>
      <p><strong>Plazos:</strong> te responderemos en un máximo de <strong>20 días hábiles</strong> desde que recibamos tu solicitud. Si procede, la haremos efectiva dentro de los <strong>15 días hábiles</strong> siguientes. La Ley permite ampliar cada plazo una sola vez por un periodo igual cuando se justifica; si lo necesitamos, te avisaremos. El trámite es gratuito.</p>
      <p>Si no te respondemos o no estás de acuerdo con la respuesta, puedes acudir a la <strong>Secretaría Anticorrupción y Buen Gobierno</strong>, la autoridad de protección de datos personales.</p>
    </S>

    <S n="7" title="Cómo revocar tu consentimiento">
      <p>Puedes retirar tu consentimiento en cualquier momento escribiendo a <Mail /> con el asunto «Revocación de consentimiento». La revocación no tiene efectos retroactivos: lo que ya se hizo con tu permiso antes de retirarlo sigue siendo válido. Si revocas el consentimiento para una finalidad necesaria (por ejemplo, tener una cuenta), ya no podremos darte ese servicio. Te responderemos en los mismos plazos que una solicitud ARCO.</p>
    </S>

    <S id="cookies" n="8" title="Cookies y tecnologías similares">
      <p>Una cookie es un archivo pequeño que el sitio guarda en tu navegador. También usamos el «almacenamiento local» del navegador, que funciona parecido. Esto es lo que usa Campus LEAF:</p>
      <div className="overflow-x-auto rounded-xl border border-[#DDE3DC]">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-[#F3F5F2] text-xs uppercase tracking-wide text-[#3E4C59]"><tr><th className="p-3">Categoría</th><th className="p-3">Nombre</th><th className="p-3">Para qué</th><th className="p-3">Duración</th></tr></thead>
          <tbody className="align-top">
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Necesaria (cookie)</td><td className="p-3 font-mono text-xs">leaf_session</td><td className="p-3">Mantener tu sesión del campus. Es segura: el código de la página no puede leerla y solo viaja por HTTPS.</td><td className="p-3">7 días, o hasta que cierres sesión</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Necesaria (almacenamiento local)</td><td className="p-3 font-mono text-xs">leaf-modulos-token</td><td className="p-3">Mantener tu sesión de Módulos de aprendizaje.</td><td className="p-3">60 días, o hasta que salgas</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Necesaria (almacenamiento local)</td><td className="p-3 font-mono text-xs">leaf-cookies-v1, leaf-design-v1 y preferencias de la página</td><td className="p-3">Recordar tu elección sobre cookies, los colores del sitio y preferencias como listas guardadas en tu navegador. No salen de tu dispositivo.</td><td className="p-3">Hasta que borres los datos del navegador</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Analítica</td><td className="p-3">—</td><td className="p-3"><strong>No usamos cookies ni herramientas de analítica</strong> (ni Google Analytics ni otras).</td><td className="p-3">—</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Publicidad</td><td className="p-3">—</td><td className="p-3"><strong>No usamos cookies de publicidad.</strong></td><td className="p-3">—</td></tr>
            <tr className="border-t border-[#E3E8E2]"><td className="p-3 font-semibold">Terceros: redes y video</td><td className="p-3">YouTube (Google)</td><td className="p-3">Reproducir los videos del podcast y del Parque dentro de la página. Usamos el modo de privacidad mejorada de YouTube, y el video solo se carga si lo aceptas.</td><td className="p-3">La que fije Google</td></tr>
          </tbody>
        </table>
      </div>
      <p>Cloudflare, nuestro proveedor de alojamiento, puede colocar una cookie técnica de seguridad si detecta tráfico sospechoso. Esa cookie es necesaria para proteger el sitio.</p>
      <p><strong>Cómo rechazarlas o cambiarlas:</strong> las cookies necesarias se cargan sin pedir permiso porque sin ellas no puedes iniciar sesión. Los videos de YouTube no se cargan hasta que los aceptas. Puedes cambiar tu elección aquí:</p>
      <button type="button" onClick={reopenCookieBanner} className="leaf-cta inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold">Configurar cookies</button>
      <p>También puedes borrar o bloquear cookies desde la configuración de tu navegador. Si bloqueas la cookie de sesión, no podrás entrar a tu cuenta.</p>
    </S>

    <S n="9" title="Menores de edad">
      <p>Campus LEAF está dirigido a la comunidad normalista adulta (mayores de 18 años). La sección Módulos de aprendizaje está diseñada para alumnos de secundaria que trabajan con los docentes en formación. Por eso aplicamos estas reglas, con base en el Código Civil Federal (patria potestad y tutela) y en los artículos 76 a 78 de la Ley General de los Derechos de Niñas, Niños y Adolescentes:</p>
      <UL>
        <li>Una persona menor de 18 años solo puede registrarse con el consentimiento de su madre, padre o tutor. Al registrarse debe confirmar que cuenta con él, y el docente responsable puede pedir ese consentimiento por escrito. Si se detecta la cuenta de un menor sin consentimiento documentado y no se entrega cuando se pide, la cuenta se da de baja.</li>
        <li>Nunca se publican la foto, el nombre completo ni la voz de un menor sin la autorización por escrito de su madre, padre o tutor.</li>
        <li>Las madres, padres o tutores pueden ejercer los derechos ARCO de sus hijos con el procedimiento de la sección 6.</li>
      </UL>
      <p><Pendiente>confirmar si las cuentas de menores deben quedar inactivas hasta recibir el consentimiento por escrito; hoy se activan al confirmar la casilla</Pendiente></p>
    </S>

    <S n="10" title="Cuánto tiempo guardamos tus datos">
      <UL>
        <li>Las sesiones duran 7 días en el campus y 60 días en Módulos de aprendizaje.</li>
        <li>Tu cuenta, tu avance y lo que subes se guardan mientras la Generación LEAF 2026–2030 esté en la Normal, o hasta que pidas cancelarlos.</li>
        <li>Al egresar la generación (2030), las cuentas se desactivan y sus datos (contraseña, correo, edad, escuela, avance, respuestas y entregas) se borran en un plazo de <Pendiente>número de meses después del egreso</Pendiente>.</li>
        <li>El registro de actividad se conserva <Pendiente>plazo, por ejemplo 12 meses</Pendiente> y después se borra.</li>
        <li>Los proyectos, artículos y podcasts publicados con autorización se conservan como archivo histórico de la generación, salvo que su autor pida retirarlos.</li>
        <li>Cuando pides cancelar tus datos, primero se bloquean (ya no se usan) y luego se borran, salvo lo que una ley obligue a conservar.</li>
      </UL>
    </S>

    <S n="11" title="Cómo protegemos tus datos">
      <p>Toda la página funciona con conexión cifrada (HTTPS). Las contraseñas se guardan cifradas, cada persona ve solo lo que su rol le permite, y únicamente el administrador puede cambiar permisos o descargar el repositorio completo. La base de datos tiene copias de restauración del proveedor y la página guarda versiones anteriores de su contenido. Ningún sistema es 100 % seguro, pero si ocurriera una vulneración que afecte tus derechos, te avisaremos.</p>
    </S>

    <S n="12" title="Cambios a este aviso">
      <p>Si cambiamos este aviso, publicaremos la nueva versión en esta misma página (<a href="/aviso-de-privacidad" className="text-[#17623F] underline">{AVISO.url}</a>) con su fecha de actualización. Si el cambio es importante (por ejemplo, una nueva finalidad o un nuevo tercero), también lo avisaremos en la página de Inicio y, si tenemos tu correo, por correo electrónico.</p>
    </S>

    <p className="border-t border-[#E3E8E2] pt-4 text-sm text-[#5B6670]">Fecha de última actualización: <strong>{AVISO.fecha}</strong>.</p>
  </LegalShell>;
}

export function TerminosPage() {
  return <LegalShell here="Términos de Uso" title="Términos de Uso">
    <p>Al usar Campus LEAF (campusleaf.com.mx) aceptas estos términos. Si no estás de acuerdo, no uses el sitio.</p>
    <S n="1" title="Qué es Campus LEAF">
      <p>Es el campus digital de la Generación LEAF 2026–2030 de la Licenciatura en Enseñanza y Aprendizaje de la Física, Escuela Normal Superior «Profesor Moisés Sáenz Garza». Es un proyecto gratuito y educativo de un grupo de estudiantes: no hay ventas, cobros ni publicidad.</p>
    </S>
    <S n="2" title="Tu cuenta">
      <UL>
        <li>Las cuentas del campus las crea el administrador para los integrantes de la generación. Las de Módulos de aprendizaje las crea cada persona.</li>
        <li>Tu cuenta es personal: no compartas tu contraseña. Avísanos a <Mail /> si crees que alguien más la usa.</li>
        <li>Los menores de 18 años necesitan el consentimiento de su madre, padre o tutor (ver el <a href="/aviso-de-privacidad" className="text-[#17623F] underline">Aviso de Privacidad</a>).</li>
      </UL>
    </S>
    <S n="3" title="Lo que publicas o subes">
      <UL>
        <li>Lo que escribes o subes sigue siendo tuyo. Nos das permiso para guardarlo, mostrarlo en la página y usarlo con fines educativos dentro del proyecto. Tu nombre, foto o voz solo se publican si lo autorizas por escrito.</li>
        <li>Los artículos pasan por la rúbrica de arbitraje y la revisión de un capitán. Los demás envíos también los revisa un capitán, y el administrador acomoda lo que se sube al repositorio. El grupo puede no publicar, corregir o retirar contenido que no cumpla estos términos.</li>
        <li>Solo sube lo que tienes derecho a compartir: cita tus fuentes (APA 7), no copies trabajos ajenos y no subas datos personales ni fotos de otras personas sin su permiso.</li>
        <li>No subas contenido ofensivo, discriminatorio, ilegal o con datos sensibles, ni archivos dañinos.</li>
      </UL>
    </S>
    <S n="4" title="Uso del sitio">
      <UL>
        <li>Úsalo para aprender y colaborar. No intentes entrar a cuentas ajenas, saltarte permisos, ni sobrecargar o dañar el sitio.</li>
        <li>Las ayudas de inteligencia artificial son sugerencias. Revisa siempre su resultado: la responsabilidad del texto es de quien lo firma.</li>
        <li>El contenido de otros sitios (por ejemplo, YouTube) se rige por sus propias reglas.</li>
      </UL>
    </S>
    <S n="5" title="Disponibilidad y cambios">
      <p>Hacemos lo posible por mantener el sitio funcionando, pero puede tener fallas o pausas. Podemos actualizar estos términos; la versión vigente es la publicada en esta página.</p>
    </S>
    <S n="6" title="Contacto">
      <p>Dudas sobre estos términos o sobre tus datos: <Mail />. El tratamiento de datos personales se explica en el <a href="/aviso-de-privacidad" className="text-[#17623F] underline">Aviso de Privacidad</a>.</p>
    </S>
    <p className="border-t border-[#E3E8E2] pt-4 text-sm text-[#5B6670]">Fecha de última actualización: <strong>{AVISO.fecha}</strong>.</p>
  </LegalShell>;
}

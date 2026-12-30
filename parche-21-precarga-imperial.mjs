import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-21-precarga-imperial-' + new Date().toISOString().replace(/[:.]/g, '-')
);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function backupIfExists(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(BACKUP_DIR, relPath);
    ensureDir(path.dirname(backupPath));
    fs.copyFileSync(fullPath, backupPath);
  }
}

function writeFileSafe(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  ensureDir(path.dirname(fullPath));
  backupIfExists(relPath);
  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log('✔ Actualizado:', relPath);
}

// 1. Agregar animaciones imperiales livianas (GPU pura) en src/styles/theme.css
const themePath = path.join(ROOT, 'src', 'styles', 'theme.css');
const CSS_START = '/* === PARCHE 21: PRECARGA IMPERIAL PANTALLA COMPLETA === */';
const CSS_END = '/* === FIN PARCHE 21 === */';
const extraCss = `${CSS_START}
/* Anillos solares giratorios detrás del escudo (SVG liviano) */
@keyframes giroHorarioLento {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes giroAntihorarioLento {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

.aureola-anillo-ext {
  animation: giroHorarioLento 44s linear infinite;
  will-change: transform;
}

.aureola-anillo-int {
  animation: giroAntihorarioLento 32s linear infinite;
  will-change: transform;
}

/* Haces de luz teatral suaves desde las esquinas superiores */
@keyframes hazLuzRespiro {
  0%, 100% {
    opacity: 0.22;
    transform: rotate(var(--ang, -24deg)) scaleX(0.95);
  }
  50% {
    opacity: 0.44;
    transform: rotate(calc(var(--ang, -24deg) + 3deg)) scaleX(1.06);
  }
}

.haz-luz-imperial {
  position: absolute;
  top: -18%;
  width: 34vw;
  min-width: 190px;
  max-width: 440px;
  height: 125%;
  transform-origin: top center;
  background: linear-gradient(
    180deg,
    rgba(255, 241, 184, 0.34) 0%,
    rgba(229, 185, 76, 0.14) 42%,
    rgba(229, 185, 76, 0.03) 72%,
    transparent 100%
  );
  clip-path: polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%);
  animation: hazLuzRespiro var(--dur, 9s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  will-change: transform, opacity;
}

/* Ondas expansivas doradas al iniciar la ceremonia con música */
@keyframes ondaCeremonialExpand {
  0% {
    transform: scale(0.72);
    opacity: 0.65;
  }
  100% {
    transform: scale(1.65);
    opacity: 0;
  }
}

.onda-ceremonial {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  border: 1.5px solid rgba(243, 208, 120, 0.65);
  box-shadow: 0 0 18px rgba(229, 185, 76, 0.35);
  animation: ondaCeremonialExpand 3.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  will-change: transform, opacity;
}

/* Motas de luz dorada ascendentes por toda la pantalla (sin estrellas) */
@keyframes motaOroSube {
  0% {
    transform: translate3d(0, 12vh, 0) scale(0.6);
    opacity: 0;
  }
  20% {
    opacity: var(--max-op, 0.65);
  }
  75% {
    opacity: calc(var(--max-op, 0.65) * 0.7);
  }
  100% {
    transform: translate3d(var(--drift, 16px), -92vh, 0) scale(1.1);
    opacity: 0;
  }
}

.mota-oro-pantalla {
  position: absolute;
  bottom: -6%;
  border-radius: 9999px;
  background: radial-gradient(circle, #fff8d6 0%, #e5b94c 52%, transparent 75%);
  animation: motaOroSube var(--dur, 11s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  will-change: transform, opacity;
}

/* Brillo sutil en las líneas del marco imperial */
@keyframes pulsoMarcoOro {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.82; }
}

.marco-filigrana-vivo {
  animation: pulsoMarcoOro 7s ease-in-out infinite;
}
${CSS_END}`;

if (fs.existsSync(themePath)) {
  backupIfExists('src/styles/theme.css');
  let themeCss = fs.readFileSync(themePath, 'utf8');
  const markerRegex = new RegExp(
    CSS_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      '[\\s\\S]*?' +
      CSS_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  if (markerRegex.test(themeCss)) {
    themeCss = themeCss.replace(markerRegex, extraCss);
  } else {
    themeCss = themeCss.trimEnd() + '\n\n' + extraCss + '\n';
  }
  fs.writeFileSync(themePath, themeCss, 'utf8');
  console.log('✔ Actualizado: src/styles/theme.css');
} else {
  writeFileSafe('src/styles/theme.css', extraCss);
}

// 2. Reescribir src/ui/Preloader.jsx con estética imperial de pantalla completa
const preloaderCode = `
import React, { useEffect, useState } from 'react';
import { Sparkles, Volume2, VolumeX, ChevronRight } from 'lucide-react';

// 10 motas sutiles de luz dorada ascendiendo por todo el escenario (ultralivianas)
const MOTAS_ORO = [
  { left: '8%', size: 6, dur: '11s', delay: '0s', drift: '18px', op: 0.65 },
  { left: '17%', size: 4, dur: '13s', delay: '3.2s', drift: '-14px', op: 0.55 },
  { left: '27%', size: 7, dur: '10.5s', delay: '1.5s', drift: '22px', op: 0.6 },
  { left: '38%', size: 4, dur: '14s', delay: '5.1s', drift: '-16px', op: 0.45 },
  { left: '49%', size: 5, dur: '12.5s', delay: '2.4s', drift: '12px', op: 0.48 },
  { left: '61%', size: 4, dur: '13.5s', delay: '6.3s', drift: '-18px', op: 0.45 },
  { left: '72%', size: 7, dur: '11.2s', delay: '0.8s', drift: '16px', op: 0.62 },
  { left: '82%', size: 5, dur: '12.8s', delay: '4.0s', drift: '-20px', op: 0.58 },
  { left: '91%', size: 6, dur: '10.8s', delay: '2.0s', drift: '14px', op: 0.68 },
  { left: '13%', size: 5, dur: '14.5s', delay: '7.4s', drift: '15px', op: 0.5 },
];

// Filigrana barroca dorada para las 4 esquinas de la pantalla
function EsquinaBarrocaSvg({ className }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 112V24C8 15 15 8 24 8H112"
        stroke="url(#gradEsquina)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 96V30C18 23.5 23.5 18 30 18H96"
        stroke="url(#gradEsquina)"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      <path
        d="M18 58C28 56 36 48 38 38C48 36 56 28 58 18"
        stroke="url(#gradEsquina)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M28 28L36 24L32 32L28 40L24 32L16 28L24 24L28 16Z"
        fill="#f6d365"
        fillOpacity="0.9"
      />
      <circle cx="48" cy="28" r="2.2" fill="#fff3c4" />
      <circle cx="28" cy="48" r="2.2" fill="#fff3c4" />
      <defs>
        <linearGradient id="gradEsquina" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff3b0" />
          <stop offset="0.5" stopColor="#e5b94c" />
          <stop offset="1" stopColor="#b57d19" stopOpacity="0.25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// Dos anillos solares concéntricos dorados detrás del escudo
function AureolaSolarSvg({ activo }) {
  return (
    <div
      className="pointer-events-none absolute -inset-7 sm:-inset-10 md:-inset-12 flex items-center justify-center"
      aria-hidden="true"
    >
      {/* Anillo exterior girando en sentido horario */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className={
          'w-full h-full aureola-anillo-ext transition-opacity duration-700 ' +
          (activo ? 'opacity-95' : 'opacity-70')
        }
      >
        <circle
          cx="180"
          cy="180"
          r="168"
          stroke="url(#oroRingExt)"
          strokeWidth="1.4"
          strokeDasharray="6 8"
        />
        <circle
          cx="180"
          cy="180"
          r="156"
          stroke="rgba(243,208,120,0.35)"
          strokeWidth="1"
        />
        {Array.from({ length: 24 }).map((_, i) => {
          const deg = i * 15;
          const isMajor = i % 3 === 0;
          return (
            <line
              key={i}
              x1="180"
              y1={isMajor ? '6' : '14'}
              x2="180"
              y2={isMajor ? '24' : '22'}
              stroke={isMajor ? '#fde68a' : 'rgba(229,185,76,0.55)'}
              strokeWidth={isMajor ? '2' : '1.2'}
              strokeLinecap="round"
              transform={'rotate(' + deg + ' 180 180)'}
            />
          );
        })}
        <defs>
          <linearGradient id="oroRingExt" x1="0" y1="0" x2="360" y2="360" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff3b0" />
            <stop offset="0.5" stopColor="#e5b94c" />
            <stop offset="1" stopColor="#00bfa5" />
          </linearGradient>
        </defs>
      </svg>

      {/* Anillo interior girando en sentido contrario */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="absolute inset-4 sm:inset-5 w-[calc(100%-2rem)] h-[calc(100%-2rem)] sm:w-[calc(100%-2.5rem)] sm:h-[calc(100%-2.5rem)] aureola-anillo-int opacity-80"
      >
        <circle
          cx="180"
          cy="180"
          r="142"
          stroke="rgba(255,243,196,0.45)"
          strokeWidth="1.2"
          strokeDasharray="22 10 4 10"
        />
        {Array.from({ length: 8 }).map((_, i) => (
          <polygon
            key={i}
            points="180,28 184,36 180,44 176,36"
            fill="#f6d365"
            transform={'rotate(' + i * 45 + ' 180 180)'}
          />
        ))}
      </svg>
    </div>
  );
}

export default function Preloader({ data, onStartWithMusic, onFinish }) {
  const [fase, setFase] = useState('esperando');
  const [progreso, setProgreso] = useState(0);
  const [logoOk, setLogoOk] = useState(true);

  const duracionMs = Math.max(4, Math.min(25, Number(data.media?.introDuracionSeg) || 9)) * 1000;
  const frase1 =
    data.media?.introFrase1 || 'Suenan las cadenas y el repique de la campanilla...';
  const frase2 =
    data.media?.introFrase2 || 'Con profunda fe, hoy adoramos a nuestro...';
  const frase3 = data.media?.introFrase3 || data.nombreNino || 'Niño Jesús "Rey Burguitos"';

  const bgDesktop = data.media?.pageBgDesktopUrl || data.media?.heroBgUrl || '';
  const bgMobile = data.media?.pageBgMobileUrl || bgDesktop;

  // Bloquea el scroll del documento mientras dura la precarga (evita doble scrollbar)
  useEffect(() => {
    const prevHtmlY = document.documentElement.style.overflowY;
    const prevBodyY = document.body.style.overflowY;
    document.documentElement.style.overflowY = 'hidden';
    document.body.style.overflowY = 'hidden';
    return () => {
      document.documentElement.style.overflowY = prevHtmlY;
      document.body.style.overflowY = prevBodyY;
    };
  }, []);

  useEffect(() => {
    setLogoOk(true);
  }, [data.media?.logoUrl]);

  const iniciarCeremonia = () => {
    if (typeof onStartWithMusic === 'function') {
      onStartWithMusic();
    }
    setFase('ceremonia');
  };

  const cerrarConCortinas = () => {
    setFase('abriendo');
    setTimeout(() => {
      onFinish();
    }, 950);
  };

  useEffect(() => {
    if (fase !== 'ceremonia') return;

    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duracionMs) * 100));
      setProgreso(pct);
      if (pct >= 100) {
        clearInterval(tick);
        cerrarConCortinas();
      }
    }, 80);

    return () => clearInterval(tick);
  }, [fase, duracionMs]);

  const acto = progreso < 34 ? 1 : progreso < 66 ? 2 : 3;
  const abriendo = fase === 'abriendo';

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden select-none">
      {/* Cortina Izquierda con cielo amatista sutil + terciopelo imperial */}
      <div
        className={
          'absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r-2 border-yellow-400/60 transition-transform duration-1000 ease-in-out ' +
          (abriendo ? '-translate-x-full' : 'translate-x-0')
        }
        style={{
          background:
            'radial-gradient(circle at right center, rgba(72, 14, 120, 0.96) 0%, #140322 76%)',
        }}
      >
        {bgDesktop && (
          <img
            src={bgDesktop}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="hidden md:block absolute inset-0 w-[200%] max-w-none h-full object-cover opacity-28 mix-blend-screen pointer-events-none"
          />
        )}
        {bgMobile && (
          <img
            src={bgMobile}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="block md:hidden absolute inset-0 w-[200%] max-w-none h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
          />
        )}
      </div>

      {/* Cortina Derecha */}
      <div
        className={
          'absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l-2 border-yellow-400/60 transition-transform duration-1000 ease-in-out ' +
          (abriendo ? 'translate-x-full' : 'translate-x-0')
        }
        style={{
          background:
            'radial-gradient(circle at left center, rgba(72, 14, 120, 0.96) 0%, #140322 76%)',
        }}
      >
        {bgDesktop && (
          <img
            src={bgDesktop}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="hidden md:block absolute inset-y-0 right-0 w-[200%] max-w-none h-full object-cover opacity-28 mix-blend-screen pointer-events-none"
          />
        )}
        {bgMobile && (
          <img
            src={bgMobile}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="block md:hidden absolute inset-y-0 right-0 w-[200%] max-w-none h-full object-cover opacity-30 mix-blend-screen pointer-events-none"
          />
        )}
      </div>

      {/* ESCENOGRAFÍA DE PANTALLA COMPLETA (Haces de luz + Marco barroco + Motas de oro) */}
      <div
        className={
          'pointer-events-none absolute inset-0 z-[5] overflow-hidden transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0' : 'opacity-100')
        }
        aria-hidden="true"
      >
        {/* Haces de luz teatral descendiendo en diagonal */}
        <span
          className="haz-luz-imperial left-[4%] sm:left-[12%]"
          style={{ '--ang': '-22deg', '--dur': '9.5s', '--delay': '0s' }}
        />
        <span
          className="haz-luz-imperial right-[4%] sm:right-[12%]"
          style={{ '--ang': '22deg', '--dur': '10.5s', '--delay': '2.5s' }}
        />

        {/* Halo cálido radial central */}
        <div
          className="absolute inset-0 flex items-center justify-center"
        >
          <div
            className="w-[420px] h-[420px] sm:w-[640px] sm:h-[640px] rounded-full aura-centro-ligera"
            style={{
              background:
                fase === 'ceremonia'
                  ? 'radial-gradient(circle, rgba(243,208,120,0.34) 0%, rgba(216,27,96,0.12) 44%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(229,185,76,0.24) 0%, rgba(126,34,206,0.12) 46%, transparent 70%)',
            }}
          />
        </div>

        {/* Motas de luz dorada ascendiendo por toda la pantalla */}
        {MOTAS_ORO.map((m, idx) => (
          <span
            key={'mota-' + idx}
            className="mota-oro-pantalla"
            style={{
              left: m.left,
              width: m.size + 'px',
              height: m.size + 'px',
              '--dur': m.dur,
              '--delay': m.delay,
              '--drift': m.drift,
              '--max-op': m.op,
            }}
          />
        ))}

        {/* Marco dorado imperial completo con filigranas barrocas en las 4 esquinas */}
        <div className="absolute inset-3 sm:inset-5 md:inset-7 border border-yellow-400/25 rounded-2xl marco-filigrana-vivo">
          <EsquinaBarrocaSvg className="absolute -top-1 -left-1 w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28" />
          <EsquinaBarrocaSvg className="absolute -top-1 -right-1 w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 -scale-x-100" />
          <EsquinaBarrocaSvg className="absolute -bottom-1 -left-1 w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 -scale-y-100" />
          <EsquinaBarrocaSvg className="absolute -bottom-1 -right-1 w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 -scale-x-100 -scale-y-100" />
        </div>
      </div>

      {/* CONTENIDO CENTRAL (proporcionado para llenar sin generar scroll) */}
      <div
        className={
          'relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-10 py-6 text-center overflow-hidden transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0 scale-105' : 'opacity-100 scale-100')
        }
      >
        {/* ESCUDO GRANDE + AUREOLA SOLAR GIRATORIA + ONDAS EXPANSIVAS */}
        <div className="relative mb-5 sm:mb-7 shrink-0 animate-float-slow">
          <div
            className={
              'relative transition-transform duration-1000 ' +
              (fase === 'ceremonia'
                ? 'h-48 w-48 sm:h-64 sm:w-64 md:h-[300px] md:w-[300px] scale-105'
                : 'h-44 w-44 sm:h-60 sm:w-60 md:h-[270px] md:w-[270px]')
            }
          >
            {/* Anillos barrocos dorados girando suavemente */}
            <AureolaSolarSvg activo={fase === 'ceremonia'} />

            {/* Ondas expansivas doradas durante la melodía de adoración */}
            {fase === 'ceremonia' && (
              <>
                <span className="onda-ceremonial" style={{ animationDelay: '0s' }} />
                <span className="onda-ceremonial" style={{ animationDelay: '1.6s' }} />
              </>
            )}

            {/* Imagen del escudo + onda gradual de brillo dorado */}
            {logoOk && data.media?.logoUrl && (
              <>
                <img
                  src={data.media.logoUrl}
                  alt={data.nombre}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoOk(false)}
                  className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_28px_rgba(229,185,76,0.8)]"
                />
                <div className="pointer-events-none absolute inset-0 z-20 logo-onda-oro">
                  <img
                    src={data.media.logoUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain logo-reflejo-brillo"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* FASE 1: BIENVENIDA IMPERIAL */}
        {fase === 'esperando' && (
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center anim-frase-apoteosica">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.34em] text-teal-300 mb-1.5 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              Portal Oficial • Festividad {data.anioFestividad}
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            </p>

            <h1 className="font-festiva text-2xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_5px_20px_rgba(0,0,0,0.85)] leading-tight">
              {data.nombre}
            </h1>

            <p className="font-virreinal italic text-lg sm:text-2xl text-purple-100/95 mt-1.5">
              Del 05 al 09 de enero {data.anioFestividad} • {data.ciudad}
            </p>

            <div className="filigrana-dorada w-56 sm:w-72 my-4 sm:my-5" />

            <button
              type="button"
              onClick={iniciarCeremonia}
              className="btn-dorado btn-ceremonial-pulso px-7 sm:px-9 py-3.5 sm:py-4 rounded-2xl text-xs sm:text-sm uppercase tracking-[0.15em] flex items-center gap-3 shadow-2xl"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              Ingresar y Adorar al Rey Burguitos
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            </button>

            <p className="text-[11px] sm:text-xs text-purple-200/80 mt-3">
              Activa el sonido para escuchar la melodía de adoración y abrir el portal
            </p>

            <button
              type="button"
              onClick={cerrarConCortinas}
              className="mt-4 text-[11px] uppercase tracking-widest text-purple-300/75 hover:text-yellow-300 flex items-center gap-1.5 transition"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Ingresar en silencio
            </button>
          </div>
        )}

        {/* FASE 2: SECUENCIA CEREMONIAL APOTEÓSICA */}
        {fase === 'ceremonia' && (
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center justify-between">
            <div className="min-h-[115px] flex flex-col items-center justify-center px-2">
              {acto === 1 && (
                <div key="acto-1" className="anim-frase-apoteosica space-y-2">
                  <p className="text-xs uppercase tracking-[0.34em] text-teal-300 flex items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                    Comienza la Adoración
                  </p>
                  <p className="font-virreinal italic text-2xl sm:text-4xl font-semibold text-yellow-100 drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] leading-snug">
                    “{frase1}”
                  </p>
                </div>
              )}

              {acto === 2 && (
                <div key="acto-2" className="anim-frase-apoteosica space-y-2">
                  <p className="font-caligrafia text-4xl sm:text-5xl text-yellow-300 drop-shadow-[0_2px_14px_rgba(229,185,76,0.6)]">
                    Fe, Tradición y Elegancia
                  </p>
                  <p className="font-virreinal text-2xl sm:text-4xl font-semibold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                    {frase2}
                  </p>
                </div>
              )}

              {acto === 3 && (
                <div key="acto-3" className="anim-frase-apoteosica space-y-2">
                  <p className="text-xs uppercase tracking-[0.34em] text-teal-300">
                    ¡Honor y Gloria!
                  </p>
                  <h2 className="font-festiva text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_6px_24px_rgba(229,185,76,0.55)]">
                    {frase3}
                  </h2>
                  <p className="font-virreinal italic text-lg sm:text-2xl text-purple-100">
                    ¡Bienvenidos a la {data.nombre}!
                  </p>
                </div>
              )}
            </div>

            <div className="w-full flex flex-col items-center mt-5">
              <div className="w-64 sm:w-80 h-1.5 bg-purple-950/90 rounded-full overflow-hidden border border-yellow-500/35">
                <div
                  className="h-full transition-all duration-100 rounded-full"
                  style={{
                    width: progreso + '%',
                    background:
                      'linear-gradient(90deg, var(--color-accent), var(--color-gold), var(--color-magenta))',
                  }}
                />
              </div>

              <button
                type="button"
                onClick={cerrarConCortinas}
                className="mt-4 text-[11px] uppercase tracking-widest text-yellow-200/80 hover:text-yellow-300 flex items-center gap-1 transition"
              >
                Ir directo al portal
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
`;

writeFileSafe('src/ui/Preloader.jsx', preloaderCode);

console.log('\n✅ Parche 21 aplicado: Precarga imperial de pantalla completa (marco barroco, aureola solar giratoria, haces de luz y ondas doradas sin doble scrollbar).');
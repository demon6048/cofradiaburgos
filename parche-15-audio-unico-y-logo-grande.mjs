import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-15-audio-logo-' + new Date().toISOString().replace(/[:.]/g, '-')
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

// 1. Parche quirúrgico en src/App.jsx: quitar "loop" y agregar "onEnded"
const appPath = path.join(ROOT, 'src', 'App.jsx');
if (fs.existsSync(appPath)) {
  backupIfExists('src/App.jsx');
  let appCode = fs.readFileSync(appPath, 'utf8');
  const audioRegex = /<audio\b[\s\S]*?\/>/;

  if (audioRegex.test(appCode)) {
    appCode = appCode.replace(audioRegex, (audioTag) => {
      let updated = audioTag.replace(/\s+loop(?:\s*=\s*\{?\s*true\s*\}?)?(?=[\s/>])/gi, '');

      if (!/\bonEnded\s*=/.test(updated)) {
        updated = updated.replace(
          /(\s*)\/>$/,
          `\n        onEnded={() => {\n          setIsPlaying(false);\n          if (audioRef.current) audioRef.current.currentTime = 0;\n        }}$1/>`
        );
      }

      return updated;
    });

    fs.writeFileSync(appPath, appCode, 'utf8');
    console.log('✔ src/App.jsx actualizado: atributo "loop" eliminado y "onEnded" agregado.');
  } else {
    console.warn('⚠ No se encontró la etiqueta <audio ... /> en src/App.jsx. Verifica manualmente.');
  }
} else {
  console.warn('⚠ No se encontró src/App.jsx');
}

// 2. Agregar estilos de brillo gradual y caída de estrellas para el logo de precarga en src/styles/theme.css
const themePath = path.join(ROOT, 'src', 'styles', 'theme.css');
const CSS_MARKER_START = '/* === PARCHE 15: LOGO PRECARGA GRANDE === */';
const CSS_MARKER_END = '/* === FIN PARCHE 15 === */';
const extraCss = `${CSS_MARKER_START}
/* Aura cálida gradual detrás del escudo (sin parpadeo) */
@keyframes logoAuraRespiro {
  0%, 100% {
    opacity: 0.48;
    transform: scale(0.95);
  }
  50% {
    opacity: 0.88;
    transform: scale(1.1);
  }
}

.logo-aura-respiro {
  animation: logoAuraRespiro 5.5s cubic-bezier(0.37, 0, 0.63, 1) infinite;
}

/* Onda gradual de brillo dorado recorriendo el escudo */
@keyframes logoOndaOro {
  0% {
    -webkit-mask-position: 100% 100%;
    mask-position: 100% 100%;
  }
  72% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
  100% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
}

.logo-onda-oro {
  mix-blend-mode: screen;
  opacity: 0.8;
  -webkit-mask-image: linear-gradient(
    120deg,
    transparent 34%,
    rgba(0, 0, 0, 0.25) 43%,
    rgba(0, 0, 0, 0.96) 50%,
    rgba(0, 0, 0, 0.25) 57%,
    transparent 66%
  );
  mask-image: linear-gradient(
    120deg,
    transparent 34%,
    rgba(0, 0, 0, 0.25) 43%,
    rgba(0, 0, 0, 0.96) 50%,
    rgba(0, 0, 0, 0.25) 57%,
    transparent 66%
  );
  -webkit-mask-size: 320% 320%;
  mask-size: 320% 320%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  animation: logoOndaOro 6.2s cubic-bezier(0.37, 0, 0.63, 1) infinite;
}

.logo-reflejo-brillo {
  filter: brightness(1.68) contrast(1.08) sepia(0.28) saturate(1.55);
}

/* Estrellas nítidas cayendo alrededor del escudo */
@keyframes preloaderStarLogo {
  0% {
    top: -10%;
    transform: translateX(0) rotate(0deg) scale(0.65);
    opacity: 0;
  }
  20% {
    opacity: var(--max-op, 0.92);
  }
  55% {
    transform: translateX(var(--sway, 10px)) rotate(125deg) scale(1);
    opacity: var(--max-op, 0.92);
  }
  85% {
    opacity: 0.35;
  }
  100% {
    top: 106%;
    transform: translateX(calc(var(--sway, 10px) * -0.45)) rotate(250deg) scale(0.6);
    opacity: 0;
  }
}

.preloader-estrella-logo {
  position: absolute;
  top: -10%;
  animation: preloaderStarLogo var(--dur, 6.5s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 3px rgba(254, 240, 138, 0.9));
  will-change: top, transform, opacity;
}

/* Estrellas definidas cayendo suavemente por toda la pantalla de precarga */
@keyframes preloaderStarPantalla {
  0% {
    transform: translate3d(0, -8vh, 0) rotate(0deg) scale(0.72);
    opacity: 0;
  }
  18% {
    opacity: var(--max-op, 0.85);
  }
  52% {
    transform: translate3d(var(--sway, 12px), 48vh, 0) rotate(110deg) scale(1.02);
    opacity: var(--max-op, 0.85);
  }
  85% {
    opacity: 0.4;
  }
  100% {
    transform: translate3d(calc(var(--sway, 12px) * -0.45), 106vh, 0) rotate(220deg) scale(0.68);
    opacity: 0;
  }
}

.preloader-estrella-pantalla {
  position: absolute;
  top: 0;
  animation: preloaderStarPantalla var(--dur, 12s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 2px rgba(254, 240, 138, 0.85));
  will-change: transform, opacity;
}
${CSS_MARKER_END}`;

if (fs.existsSync(themePath)) {
  backupIfExists('src/styles/theme.css');
  let themeCss = fs.readFileSync(themePath, 'utf8');
  const markerRegex = new RegExp(
    CSS_MARKER_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      '[\\s\\S]*?' +
      CSS_MARKER_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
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

// 3. Actualizar src/ui/Preloader.jsx con logo más grande, onda de brillo dorado y lluvia de estrellas definidas
const preloaderCode = `
import React, { useEffect, useState } from 'react';
import { Sparkles, Volume2, VolumeX, Bell, ChevronRight } from 'lucide-react';

// Estrellas nítidas que caen alrededor y sobre el escudo
const ESTRELLAS_LOGO = [
  { left: '8%', size: 12, tipo: 4, dur: '5.8s', delay: '0s', sway: '8px', op: 0.92, color: '#fffbeb' },
  { left: '20%', size: 10, tipo: 5, dur: '7.2s', delay: '2.1s', sway: '-7px', op: 0.86, color: '#fde047' },
  { left: '34%', size: 8, tipo: 4, dur: '6.4s', delay: '4.0s', sway: '6px', op: 0.78, color: '#fef3c7' },
  { left: '49%', size: 11, tipo: 5, dur: '6.9s', delay: '1.3s', sway: '-8px', op: 0.9, color: '#ffffff' },
  { left: '64%', size: 9, tipo: 4, dur: '5.5s', delay: '3.2s', sway: '7px', op: 0.84, color: '#facc15' },
  { left: '78%', size: 12, tipo: 5, dur: '7.0s', delay: '0.7s', sway: '-9px', op: 0.92, color: '#fffbeb' },
  { left: '91%', size: 10, tipo: 4, dur: '6.1s', delay: '2.8s', sway: '6px', op: 0.85, color: '#fde68a' },
];

// Estrellas nítidas que caen por todo el telón de bienvenida
const ESTRELLAS_PANTALLA = [
  { left: '6%', size: 12, tipo: 5, dur: '11.5s', delay: '0s', sway: '10px', op: 0.85, color: '#fde047' },
  { left: '15%', size: 9, tipo: 4, dur: '13.5s', delay: '3.6s', sway: '-9px', op: 0.72, color: '#ffffff' },
  { left: '26%', size: 10, tipo: 5, dur: '12.5s', delay: '1.8s', sway: '11px', op: 0.68, color: '#fef3c7' },
  { left: '42%', size: 8, tipo: 4, dur: '14.5s', delay: '5.4s', sway: '-8px', op: 0.52, color: '#fde68a' },
  { left: '58%', size: 8, tipo: 5, dur: '15s', delay: '2.5s', sway: '9px', op: 0.5, color: '#fffbeb' },
  { left: '73%', size: 11, tipo: 4, dur: '12.8s', delay: '4.7s', sway: '-10px', op: 0.72, color: '#fde047' },
  { left: '84%', size: 12, tipo: 5, dur: '11.8s', delay: '1.1s', sway: '9px', op: 0.85, color: '#ffffff' },
  { left: '93%', size: 10, tipo: 4, dur: '13s', delay: '6.2s', sway: '-9px', op: 0.8, color: '#facc15' },
];

function EstrellaNitidaSvg({ size, tipo, color }) {
  if (tipo === 5) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 1.2L14.85 8.55L22.7 9.1L16.65 14.15L18.55 21.8L12 17.6L5.45 21.8L7.35 14.15L1.3 9.1L9.15 8.55L12 1.2Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="0.55"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 0.5L14.1 9.9L23.5 12L14.1 14.1L12 23.5L9.9 14.1L0.5 12L9.9 9.9L12 0.5Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="0.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function CadenaDoradaSvg({ className }) {
  return (
    <svg
      viewBox="0 0 44 420"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="oroCadena" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#e5b94c" />
          <stop offset="100%" stopColor="#9a6b14" />
        </linearGradient>
      </defs>
      {Array.from({ length: 13 }).map((_, idx) => {
        const y = idx * 30 + 6;
        const isFront = idx % 2 === 0;
        return isFront ? (
          <rect
            key={idx}
            x="13"
            y={y}
            width="18"
            height="34"
            rx="9"
            stroke="url(#oroCadena)"
            strokeWidth="4.2"
          />
        ) : (
          <line
            key={idx}
            x1="22"
            y1={y - 2}
            x2="22"
            y2={y + 32}
            stroke="url(#oroCadena)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      })}
      <path
        d="M11 402C11 394 15 389 22 389C29 389 33 394 33 402L37 411H7L11 402Z"
        fill="url(#oroCadena)"
      />
      <circle cx="22" cy="414" r="3.5" fill="#fff3b0" />
    </svg>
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
    }, 1050);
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
    }, 50);

    return () => clearInterval(tick);
  }, [fase, duracionMs]);

  const acto = progreso < 34 ? 1 : progreso < 66 ? 2 : 3;
  const abriendo = fase === 'abriendo';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Cortina Izquierda */}
      <div
        className={
          'absolute inset-y-0 left-0 w-1/2 border-r-2 border-yellow-400/60 transition-transform duration-1000 ease-in-out ' +
          (abriendo ? '-translate-x-full' : 'translate-x-0')
        }
        style={{
          background:
            'radial-gradient(circle at right center, rgba(64, 11, 108, 0.98) 0%, #150323 78%)',
        }}
      />

      {/* Cortina Derecha */}
      <div
        className={
          'absolute inset-y-0 right-0 w-1/2 border-l-2 border-yellow-400/60 transition-transform duration-1000 ease-in-out ' +
          (abriendo ? 'translate-x-full' : 'translate-x-0')
        }
        style={{
          background:
            'radial-gradient(circle at left center, rgba(64, 11, 108, 0.98) 0%, #150323 78%)',
        }}
      />

      {/* Lluvia suave de estrellas definidas en todo el telón */}
      <div
        className={
          'pointer-events-none absolute inset-0 z-[5] overflow-hidden transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0' : 'opacity-100')
        }
        aria-hidden="true"
      >
        {ESTRELLAS_PANTALLA.map((s, idx) => (
          <span
            key={'pant-star-' + idx}
            className="preloader-estrella-pantalla"
            style={{
              left: s.left,
              '--dur': s.dur,
              '--delay': s.delay,
              '--sway': s.sway,
              '--max-op': s.op,
            }}
          >
            <EstrellaNitidaSvg size={s.size} tipo={s.tipo} color={s.color} />
          </span>
        ))}
      </div>

      {/* Capa central */}
      <div
        className={
          'relative z-10 w-full h-full flex flex-col items-center justify-center px-5 py-6 overflow-y-auto text-center transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0 scale-105' : 'opacity-100 scale-100')
        }
      >
        {/* Rayos dorados divinos girando */}
        <div
          className={
            'pointer-events-none absolute w-[560px] h-[560px] sm:w-[820px] sm:h-[820px] rounded-full rayos-divinos transition-opacity duration-1000 ' +
            (fase === 'ceremonia' ? 'opacity-100' : 'opacity-70')
          }
        />

        {/* Halo cálido central */}
        <div
          className="pointer-events-none absolute w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full blur-3xl logo-aura-respiro"
          style={{
            background:
              fase === 'ceremonia'
                ? 'radial-gradient(circle, rgba(243,208,120,0.46) 0%, rgba(216,27,96,0.14) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(229,185,76,0.34) 0%, transparent 72%)',
          }}
        />

        {/* Cadenas ceremoniales doradas */}
        <div className="pointer-events-none absolute top-0 left-3 sm:left-10 md:left-16 flex gap-3 opacity-75">
          <CadenaDoradaSvg
            className={
              'w-5 sm:w-7 h-56 sm:h-80 ' +
              (fase === 'ceremonia' ? 'cadena-adoracion-rapida' : 'cadena-adoracion')
            }
          />
          <CadenaDoradaSvg
            className={
              'hidden sm:block w-5 h-64 opacity-70 ' +
              (fase === 'ceremonia' ? 'cadena-adoracion-rapida' : 'cadena-adoracion')
            }
          />
        </div>

        <div className="pointer-events-none absolute top-0 right-3 sm:right-10 md:right-16 flex gap-3 opacity-75">
          <CadenaDoradaSvg
            className={
              'hidden sm:block w-5 h-64 opacity-70 ' +
              (fase === 'ceremonia' ? 'cadena-adoracion-rapida' : 'cadena-adoracion')
            }
          />
          <CadenaDoradaSvg
            className={
              'w-5 sm:w-7 h-56 sm:h-80 ' +
              (fase === 'ceremonia' ? 'cadena-adoracion-rapida' : 'cadena-adoracion')
            }
          />
        </div>

        {/* ESCUDO PROTAGONISTA: más grande, onda gradual de brillo dorado y lluvia de estrellas alrededor */}
        <div className="relative mb-4 sm:mb-5 animate-float-slow shrink-0">
          <div className="pointer-events-none absolute -inset-8 rounded-full bg-yellow-400/25 blur-3xl logo-aura-respiro" />

          <div
            className={
              'relative transition-all duration-1000 ' +
              (fase === 'ceremonia'
                ? 'h-56 w-56 sm:h-72 sm:w-72 md:h-[330px] md:w-[330px] scale-105'
                : 'h-48 w-48 sm:h-64 sm:w-64 md:h-[290px] md:w-[290px]')
            }
          >
            {logoOk && data.media?.logoUrl && (
              <>
                {/* Imagen base del escudo */}
                <img
                  src={data.media.logoUrl}
                  alt={data.nombre}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoOk(false)}
                  className="relative w-full h-full object-contain drop-shadow-[0_0_32px_rgba(229,185,76,0.82)]"
                />

                {/* Onda gradual de luz dorada recorriendo únicamente la silueta del escudo */}
                <div className="pointer-events-none absolute inset-0 logo-onda-oro">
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

            {/* Lluvia de estrellas nítidas cayendo alrededor y sobre el escudo */}
            <div
              className="pointer-events-none absolute -inset-x-5 -inset-y-3 overflow-hidden"
              aria-hidden="true"
            >
              {ESTRELLAS_LOGO.map((s, idx) => (
                <span
                  key={'logo-star-' + idx}
                  className="preloader-estrella-logo"
                  style={{
                    left: s.left,
                    '--dur': s.dur,
                    '--delay': s.delay,
                    '--sway': s.sway,
                    '--max-op': s.op,
                  }}
                >
                  <EstrellaNitidaSvg size={s.size} tipo={s.tipo} color={s.color} />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* FASE 1: BIENVENIDA */}
        {fase === 'esperando' && (
          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center anim-frase-apoteosica">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-teal-300 mb-1.5 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              Portal Oficial • Festividad {data.anioFestividad}
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            </p>

            <h1 className="font-festiva text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)]">
              {data.nombre}
            </h1>

            <p className="font-virreinal italic text-lg sm:text-xl text-purple-100/90 mt-1.5">
              Del 05 al 09 de enero {data.anioFestividad} • {data.ciudad}
            </p>

            <div className="filigrana-dorada w-56 my-4 sm:my-5" />

            <button
              type="button"
              onClick={iniciarCeremonia}
              className="btn-dorado btn-ceremonial-pulso px-6 sm:px-7 py-3.5 sm:py-4 rounded-2xl text-xs sm:text-sm uppercase tracking-[0.14em] flex items-center gap-2.5 shadow-2xl"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              Ingresar y Adorar al Rey Burguitos
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <p className="text-[11px] text-purple-200/75 mt-2.5">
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

        {/* FASE 2: SECUENCIA APOTEÓSICA */}
        {fase === 'ceremonia' && (
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center min-h-[195px] justify-between">
            <div className="min-h-[115px] flex flex-col items-center justify-center px-2">
              {acto === 1 && (
                <div key="acto-1" className="anim-frase-apoteosica space-y-2">
                  <p className="text-xs uppercase tracking-[0.35em] text-teal-300 flex items-center justify-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
                    Comienza la Adoración
                  </p>
                  <p className="font-virreinal italic text-2xl sm:text-4xl font-semibold text-yellow-100 drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] leading-snug">
                    “{frase1}”
                  </p>
                </div>
              )}

              {acto === 2 && (
                <div key="acto-2" className="anim-frase-apoteosica space-y-2">
                  <p className="font-caligrafia text-3xl sm:text-5xl text-yellow-300 drop-shadow-[0_2px_14px_rgba(229,185,76,0.6)]">
                    Fe, Tradición y Elegancia
                  </p>
                  <p className="font-virreinal text-2xl sm:text-4xl font-semibold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                    {frase2}
                  </p>
                </div>
              )}

              {acto === 3 && (
                <div key="acto-3" className="anim-frase-apoteosica space-y-2">
                  <p className="text-xs uppercase tracking-[0.35em] text-teal-300">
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

            <div className="w-full flex flex-col items-center mt-4">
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

console.log('\n✅ Parche 15 aplicado: Audio de una sola pasada (sin loop) + Escudo grande con brillo dorado gradual y estrellas definidas.');
console.log('👉 Recarga http://localhost:5173 para verificar y luego sube a GitHub/Vercel.');
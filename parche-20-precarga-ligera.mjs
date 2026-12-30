import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-20-precarga-ligera-' + new Date().toISOString().replace(/[:.]/g, '-')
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

// 1. Parche quirúrgico en src/App.jsx: no animar CapaFrente oculta mientras la precarga está activa
const appPath = path.join(ROOT, 'src', 'App.jsx');
if (fs.existsSync(appPath)) {
  backupIfExists('src/App.jsx');
  let appCode = fs.readFileSync(appPath, 'utf8');
  if (
    appCode.includes('<CapaFrente media={data.media} />') &&
    !appCode.includes('{!loading && <CapaFrente')
  ) {
    appCode = appCode.replace(
      '<CapaFrente media={data.media} />',
      '{!loading && <CapaFrente media={data.media} />}'
    );
    fs.writeFileSync(appPath, appCode, 'utf8');
    console.log('✔ Optimizado: src/App.jsx (CapaFrente inicia al abrir el telón)');
  } else {
    console.log('ℹ src/App.jsx ya tenía CapaFrente optimizada.');
  }
}

// 2. Actualizar estilos livianos GPU (solo transform + opacity) en src/styles/theme.css
const themePath = path.join(ROOT, 'src', 'styles', 'theme.css');
const CSS_START = '/* === PARCHE 20: PRECARGA LIGERA Y CENTRADA === */';
const CSS_END = '/* === FIN PARCHE 20 === */';
const extraCss = `${CSS_START}
/* Contenedor oculto de scrollbar solo en precarga por seguridad en pantallas muy bajas */
.preloader-scroll-oculto {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.preloader-scroll-oculto::-webkit-scrollbar {
  display: none;
}

/* Cadena ceremonial liviana (solo transform GPU, sin filtros pesados) */
@keyframes cadenaMecerLigera {
  0%, 100% {
    transform: rotate(-3deg);
  }
  50% {
    transform: rotate(3deg);
  }
}

.cadena-centro-suave {
  transform-origin: top center;
  animation: cadenaMecerLigera 3.4s ease-in-out infinite;
  will-change: transform;
}

.cadena-centro-activa {
  transform-origin: top center;
  animation: cadenaMecerLigera 1.5s ease-in-out infinite;
  will-change: transform;
}

/* Caída de estrellas contenida únicamente dentro del medallón central (GPU pura) */
@keyframes estrellaMedallonCaida {
  0% {
    transform: translate3d(0, -18px, 0) rotate(0deg) scale(0.7);
    opacity: 0;
  }
  20% {
    opacity: var(--max-op, 0.9);
  }
  78% {
    opacity: var(--max-op, 0.85);
  }
  100% {
    transform: translate3d(var(--sway, 8px), 250px, 0) rotate(180deg) scale(0.65);
    opacity: 0;
  }
}

.estrella-medallon {
  position: absolute;
  top: 0;
  animation: estrellaMedallonCaida var(--dur, 5.2s) linear infinite;
  animation-delay: var(--delay, 0s);
  will-change: transform, opacity;
}

/* Aura dorada suave en el centro (sin blur animado ni conic-gradient gigante) */
@keyframes auraCentroSuave {
  0%, 100% {
    opacity: 0.55;
    transform: scale(0.96);
  }
  50% {
    opacity: 0.85;
    transform: scale(1.04);
  }
}

.aura-centro-ligera {
  animation: auraCentroSuave 5.5s ease-in-out infinite;
  will-change: transform, opacity;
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

// 3. Reescribir src/ui/Preloader.jsx: sin doble scrollbar, liviano y con estrellas + campanas centradas en un solo bloque
const preloaderCode = `
import React, { useEffect, useState } from 'react';
import { Sparkles, Volume2, VolumeX, Bell, ChevronRight } from 'lucide-react';

// 8 estrellas definidas contenidas únicamente dentro del medallón central del escudo
const ESTRELLAS_CENTRO = [
  { left: '12%', size: 11, tipo: 4, dur: '4.8s', delay: '0s', sway: '8px', op: 0.9, color: '#fffbeb' },
  { left: '24%', size: 9, tipo: 5, dur: '5.6s', delay: '1.7s', sway: '-6px', op: 0.85, color: '#fde047' },
  { left: '36%', size: 8, tipo: 4, dur: '5.1s', delay: '3.2s', sway: '6px', op: 0.78, color: '#fef3c7' },
  { left: '49%', size: 10, tipo: 5, dur: '5.9s', delay: '0.9s', sway: '-7px', op: 0.88, color: '#ffffff' },
  { left: '62%', size: 8, tipo: 4, dur: '4.9s', delay: '2.5s', sway: '7px', op: 0.82, color: '#facc15' },
  { left: '74%', size: 11, tipo: 5, dur: '5.4s', delay: '0.4s', sway: '-8px', op: 0.9, color: '#fffbeb' },
  { left: '85%', size: 9, tipo: 4, dur: '5.2s', delay: '2.1s', sway: '6px', op: 0.85, color: '#fde68a' },
  { left: '19%', size: 7, tipo: 4, dur: '6.1s', delay: '3.9s', sway: '-5px', op: 0.72, color: '#ffffff' },
];

function EstrellaSvg({ size, tipo, color }) {
  if (tipo === 5) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 1.2L14.85 8.55L22.7 9.1L16.65 14.15L18.55 21.8L12 17.6L5.45 21.8L7.35 14.15L1.3 9.1L9.15 8.55L12 1.2Z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 0.5L14.1 9.9L23.5 12L14.1 14.1L12 23.5L9.9 14.1L0.5 12L9.9 9.9L12 0.5Z"
        fill={color}
      />
    </svg>
  );
}

// Cadena dorada proporcionada con campanilla (encajada junto al escudo en el bloque central)
function CadenaCampanaSvg({ idSuffix, className }) {
  const gradId = 'oroCadena_' + idSuffix;
  return (
    <svg viewBox="0 0 40 250" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#e5b94c" />
          <stop offset="100%" stopColor="#9a6b14" />
        </linearGradient>
      </defs>
      {Array.from({ length: 7 }).map((_, idx) => {
        const y = idx * 28 + 4;
        const isFront = idx % 2 === 0;
        return isFront ? (
          <rect
            key={idx}
            x="12"
            y={y}
            width="16"
            height="30"
            rx="8"
            stroke={'url(#' + gradId + ')'}
            strokeWidth="3.8"
          />
        ) : (
          <line
            key={idx}
            x1="20"
            y1={y - 2}
            x2="20"
            y2={y + 28}
            stroke={'url(#' + gradId + ')'}
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}
      {/* Campanilla */}
      <path
        d="M9 224C9 216 13.5 210 20 210C26.5 210 31 216 31 224L35 234H5L9 224Z"
        fill={'url(#' + gradId + ')'}
      />
      <circle cx="20" cy="238" r="3.5" fill="#fff3b0" />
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

  // Bloquea el scroll del documento mientras dura la precarga (elimina el doble scrollbar)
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
  const cadenaClass = fase === 'ceremonia' ? 'cadena-centro-activa' : 'cadena-centro-suave';

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden select-none">
      {/* Cortina Izquierda */}
      <div
        className={
          'absolute inset-y-0 left-0 w-1/2 border-r-2 border-yellow-400/55 transition-transform duration-1000 ease-in-out ' +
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
          'absolute inset-y-0 right-0 w-1/2 border-l-2 border-yellow-400/55 transition-transform duration-1000 ease-in-out ' +
          (abriendo ? 'translate-x-full' : 'translate-x-0')
        }
        style={{
          background:
            'radial-gradient(circle at left center, rgba(64, 11, 108, 0.98) 0%, #150323 78%)',
        }}
      />

      {/* Resplandor de fondo fijo y contenido (NUNCA genera scroll) */}
      <div
        className={
          'pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0' : 'opacity-100')
        }
        aria-hidden="true"
      >
        <div
          className="w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] rounded-full aura-centro-ligera"
          style={{
            background:
              fase === 'ceremonia'
                ? 'radial-gradient(circle, rgba(243,208,120,0.34) 0%, rgba(216,27,96,0.10) 48%, transparent 72%)'
                : 'radial-gradient(circle, rgba(229,185,76,0.24) 0%, rgba(126,34,206,0.10) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Contenido principal centrado en una sola pantalla */}
      <div
        className={
          'relative z-10 w-full h-full flex flex-col items-center justify-center px-5 py-4 text-center overflow-y-auto overflow-x-hidden preloader-scroll-oculto transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0 scale-105' : 'opacity-100 scale-100')
        }
      >
        {/* MEDALLÓN CENTRAL ÚNICO: Escudo + Cadenas con Campanas + Lluvia de Estrellas contenida */}
        <div className="relative w-full max-w-[330px] sm:max-w-[430px] h-[205px] sm:h-[250px] md:h-[275px] flex items-center justify-center mb-3 sm:mb-4 shrink-0 overflow-hidden rounded-3xl">
          {/* Estrellas cayendo solo dentro de este medallón central */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {ESTRELLAS_CENTRO.map((s, idx) => (
              <span
                key={'star-c-' + idx}
                className="estrella-medallon"
                style={{
                  left: s.left,
                  '--dur': s.dur,
                  '--delay': s.delay,
                  '--sway': s.sway,
                  '--max-op': s.op,
                }}
              >
                <EstrellaSvg size={s.size} tipo={s.tipo} color={s.color} />
              </span>
            ))}
          </div>

          {/* Cadena y campana izquierda enmarcando el escudo */}
          <div className="pointer-events-none absolute top-0 left-2 sm:left-4 h-[175px] sm:h-[215px] opacity-85">
            <CadenaCampanaSvg idSuffix="izq" className={'w-7 sm:w-9 h-full ' + cadenaClass} />
          </div>

          {/* Cadena y campana derecha enmarcando el escudo */}
          <div className="pointer-events-none absolute top-0 right-2 sm:right-4 h-[175px] sm:h-[215px] opacity-85">
            <CadenaCampanaSvg idSuffix="der" className={'w-7 sm:w-9 h-full ' + cadenaClass} />
          </div>

          {/* Escudo central protagonista */}
          <div
            className={
              'relative z-10 transition-transform duration-700 ' +
              (fase === 'ceremonia'
                ? 'h-44 w-44 sm:h-56 sm:w-56 md:h-64 md:w-64 scale-105'
                : 'h-40 w-40 sm:h-52 sm:w-52 md:h-60 md:w-60')
            }
          >
            {logoOk && data.media?.logoUrl && (
              <>
                <img
                  src={data.media.logoUrl}
                  alt={data.nombre}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoOk(false)}
                  className="relative w-full h-full object-contain drop-shadow-[0_0_20px_rgba(229,185,76,0.72)]"
                />
                {/* Onda dorada suave solo sobre la silueta del escudo */}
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
          </div>
        </div>

        {/* FASE 1: BIENVENIDA */}
        {fase === 'esperando' && (
          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center anim-frase-apoteosica">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.32em] text-teal-300 mb-1 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              Portal Oficial • Festividad {data.anioFestividad}
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            </p>

            <h1 className="font-festiva text-2xl sm:text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] leading-tight">
              {data.nombre}
            </h1>

            <p className="font-virreinal italic text-base sm:text-xl text-purple-100/90 mt-1">
              Del 05 al 09 de enero {data.anioFestividad} • {data.ciudad}
            </p>

            <div className="filigrana-dorada w-48 sm:w-56 my-3.5 sm:my-4" />

            <button
              type="button"
              onClick={iniciarCeremonia}
              className="btn-dorado btn-ceremonial-pulso px-6 sm:px-7 py-3.5 rounded-2xl text-xs sm:text-sm uppercase tracking-[0.14em] flex items-center gap-2.5 shadow-2xl"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              Ingresar y Adorar al Rey Burguitos
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            </button>

            <p className="text-[11px] text-purple-200/75 mt-2.5">
              Activa el sonido para escuchar la melodía de adoración y abrir el portal
            </p>

            <button
              type="button"
              onClick={cerrarConCortinas}
              className="mt-3.5 text-[11px] uppercase tracking-widest text-purple-300/75 hover:text-yellow-300 flex items-center gap-1.5 transition"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Ingresar en silencio
            </button>
          </div>
        )}

        {/* FASE 2: SECUENCIA CEREMONIAL */}
        {fase === 'ceremonia' && (
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center justify-between">
            <div className="min-h-[105px] flex flex-col items-center justify-center px-2">
              {acto === 1 && (
                <div key="acto-1" className="anim-frase-apoteosica space-y-1.5">
                  <p className="text-xs uppercase tracking-[0.32em] text-teal-300 flex items-center justify-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-yellow-300" />
                    Comienza la Adoración
                  </p>
                  <p className="font-virreinal italic text-xl sm:text-3xl md:text-4xl font-semibold text-yellow-100 leading-snug">
                    “{frase1}”
                  </p>
                </div>
              )}

              {acto === 2 && (
                <div key="acto-2" className="anim-frase-apoteosica space-y-1.5">
                  <p className="font-caligrafia text-3xl sm:text-5xl text-yellow-300">
                    Fe, Tradición y Elegancia
                  </p>
                  <p className="font-virreinal text-xl sm:text-3xl md:text-4xl font-semibold text-white">
                    {frase2}
                  </p>
                </div>
              )}

              {acto === 3 && (
                <div key="acto-3" className="anim-frase-apoteosica space-y-1.5">
                  <p className="text-xs uppercase tracking-[0.32em] text-teal-300">
                    ¡Honor y Gloria!
                  </p>
                  <h2 className="font-festiva text-2xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500">
                    {frase3}
                  </h2>
                  <p className="font-virreinal italic text-base sm:text-xl text-purple-100">
                    ¡Bienvenidos a la {data.nombre}!
                  </p>
                </div>
              )}
            </div>

            <div className="w-full flex flex-col items-center mt-4">
              <div className="w-60 sm:w-80 h-1.5 bg-purple-950/90 rounded-full overflow-hidden border border-yellow-500/35">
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
                className="mt-3.5 text-[11px] uppercase tracking-widest text-yellow-200/80 hover:text-yellow-300 flex items-center gap-1 transition"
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

console.log('\n✅ Parche 20 aplicado: Doble scrollbar eliminado + Estrellas y campanas centradas en un solo medallón liviano.');
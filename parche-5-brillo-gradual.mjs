import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-5-brillo-gradual-' + new Date().toISOString().replace(/[:.]/g, '-')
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

const files = {
  'src/styles/theme.css': `
:root {
  --color-primary: #3b0764;
  --color-primary-dark: #160424;
  --color-gold: #e5b94c;
  --color-accent: #00bfa5;
  --color-magenta: #d81b60;
}

body {
  font-family: 'Montserrat', system-ui, sans-serif;
  background-color: var(--color-primary-dark);
  color: #f8f5ff;
  overflow-x: hidden;
}

.font-festiva {
  font-family: 'Cinzel', Georgia, serif;
}

.borde-arcoiris-dorado {
  position: relative;
  height: 3px;
  overflow: hidden;
  background: linear-gradient(
    90deg,
    var(--color-gold) 0%,
    var(--color-accent) 22%,
    #2563eb 42%,
    var(--color-gold) 65%,
    var(--color-magenta) 86%,
    var(--color-gold) 100%
  );
}

.borde-arcoiris-dorado::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 35%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.85), transparent);
  animation: shimmerSweep 5.5s ease-in-out infinite;
}

@keyframes shimmerSweep {
  0% { transform: translateX(-140%); }
  100% { transform: translateX(420%); }
}

.filigrana-dorada {
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(229, 185, 76, 0.35) 20%,
    rgba(255, 232, 163, 0.9) 50%,
    rgba(229, 185, 76, 0.35) 80%,
    transparent 100%
  );
}

.nav-item-royal {
  position: relative;
  transition: color 0.25s ease, transform 0.25s ease, text-shadow 0.25s ease;
}

.nav-item-royal::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -2px;
  width: 0;
  height: 2px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
  transition: width 0.3s ease;
}

.nav-item-royal:hover::before {
  width: 85%;
}

.nav-activo-glow {
  color: var(--color-gold);
  text-shadow:
    0 0 12px rgba(229, 185, 76, 0.85),
    0 0 26px rgba(229, 185, 76, 0.45);
}

.nav-spotlight {
  background: radial-gradient(circle at center, rgba(229, 185, 76, 0.24) 0%, transparent 72%);
}

.nav-diamante {
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}

.escudo-aura {
  filter: drop-shadow(0 0 10px rgba(229, 185, 76, 0.55));
  transition: transform 0.35s ease, filter 0.35s ease;
}

.escudo-aura:hover {
  transform: scale(1.07);
  filter: drop-shadow(0 0 18px rgba(229, 185, 76, 0.9));
}

.glass-morado {
  background: linear-gradient(145deg, rgba(42, 8, 72, 0.78), rgba(18, 3, 32, 0.88));
  border: 1px solid rgba(229, 185, 76, 0.32);
  backdrop-filter: blur(12px);
  box-shadow: 0 12px 34px rgba(8, 1, 16, 0.45);
}

.btn-dorado {
  background: linear-gradient(135deg, #f3d078 0%, #c9922c 100%);
  color: #1c052b;
  font-weight: 700;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-dorado:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(229, 185, 76, 0.38);
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.animate-float-slow {
  animation: floatSlow 4s ease-in-out infinite;
}

/* Partículas doradas ascendentes muy suaves en el cielo (Capa Inferior) */
@keyframes dustRise {
  0% {
    transform: translateY(0) scale(0.8);
    opacity: 0;
  }
  30% {
    opacity: 0.45;
  }
  70% {
    opacity: 0.35;
  }
  100% {
    transform: translateY(-140px) scale(1.15);
    opacity: 0;
  }
}

.chispa-dorada {
  position: absolute;
  border-radius: 9999px;
  background: radial-gradient(circle, #fff7d6 0%, #e5b94c 55%, transparent 100%);
  box-shadow: 0 0 8px rgba(229, 185, 76, 0.65);
  animation: dustRise var(--dur, 12s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

/* 1. Respiración ultra gradual de la Capa Frente (sin saltos ni parpadeos) */
@keyframes respiroDoradoSuave {
  0%, 100% {
    filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.62)) brightness(0.97) saturate(0.98);
  }
  50% {
    filter: drop-shadow(0 6px 22px rgba(229, 185, 76, 0.26))
            drop-shadow(0 8px 20px rgba(0, 0, 0, 0.56))
            brightness(1.06)
            saturate(1.06);
  }
}

.frente-base-suave {
  animation: respiroDoradoSuave 12s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  will-change: filter;
}

/* 2. Onda de luz dorada gradual que recorre las rosas, azucenas y filigranas */
@keyframes ondaLuzDorada {
  0% {
    -webkit-mask-position: 100% 100%;
    mask-position: 100% 100%;
  }
  75% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
  100% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
}

.capa-onda-luz {
  mix-blend-mode: screen;
  opacity: 0.72;
  -webkit-mask-image: linear-gradient(
    125deg,
    transparent 34%,
    rgba(0, 0, 0, 0.28) 43%,
    rgba(0, 0, 0, 0.95) 50%,
    rgba(0, 0, 0, 0.28) 57%,
    transparent 66%
  );
  mask-image: linear-gradient(
    125deg,
    transparent 34%,
    rgba(0, 0, 0, 0.28) 43%,
    rgba(0, 0, 0, 0.95) 50%,
    rgba(0, 0, 0, 0.28) 57%,
    transparent 66%
  );
  -webkit-mask-size: 300% 300%;
  mask-size: 300% 300%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  animation: ondaLuzDorada 10.5s cubic-bezier(0.37, 0, 0.63, 1) infinite;
}

.frente-reflejo-oro {
  filter: brightness(1.65) contrast(1.08) sepia(0.3) saturate(1.55)
    drop-shadow(0 0 12px rgba(253, 224, 71, 0.65));
}

/* 3. Estrella viajera suave con aura que desliza su luz por la escena */
@keyframes luzViajeraDiagonal {
  0% {
    transform: translate3d(-8vw, -6vh, 0) scale(0.7);
    opacity: 0;
  }
  18% {
    opacity: 0.85;
  }
  60% {
    opacity: 0.65;
  }
  78% {
    transform: translate3d(104vw, 92vh, 0) scale(1.05);
    opacity: 0;
  }
  100% {
    transform: translate3d(104vw, 92vh, 0) scale(0.7);
    opacity: 0;
  }
}

.estrella-onda-viajera {
  position: absolute;
  top: 0;
  left: 0;
  width: 220px;
  height: 220px;
  border-radius: 9999px;
  background: radial-gradient(
    circle,
    rgba(255, 250, 220, 0.55) 0%,
    rgba(243, 208, 120, 0.22) 28%,
    rgba(229, 185, 76, 0.06) 55%,
    transparent 72%
  );
  filter: blur(8px);
  animation: luzViajeraDiagonal 10.5s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  will-change: transform, opacity;
}

/* 4. Lluvia sedosa y gradual de estrellas finas */
@keyframes starFallGradual {
  0% {
    transform: translate3d(0, -8vh, 0) rotate(0deg) scale(0.65);
    opacity: 0;
  }
  25% {
    opacity: var(--max-op, 0.6);
  }
  55% {
    transform: translate3d(var(--sway, 16px), 50vh, 0) rotate(95deg) scale(1);
    opacity: calc(var(--max-op, 0.6) * 0.85);
  }
  85% {
    opacity: 0.25;
  }
  100% {
    transform: translate3d(calc(var(--sway, 16px) * -0.4), 106vh, 0) rotate(190deg) scale(0.6);
    opacity: 0;
  }
}

.estrella-cayendo-suave {
  position: absolute;
  top: 0;
  animation: starFallGradual var(--dur, 16s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 6px rgba(254, 240, 138, 0.65));
  will-change: transform, opacity;
}
`,

  'src/ui/CapasEscenario.jsx': `
import React from 'react';

const CHISPAS = [
  { left: '14%', bottom: '8%', size: 4, dur: '11s', delay: '0s' },
  { left: '28%', bottom: '14%', size: 3, dur: '13s', delay: '2.5s' },
  { left: '44%', bottom: '6%', size: 4, dur: '12s', delay: '1.2s' },
  { left: '62%', bottom: '12%', size: 3, dur: '14s', delay: '4.1s' },
  { left: '78%', bottom: '9%', size: 4, dur: '11.5s', delay: '1.8s' },
  { left: '89%', bottom: '15%', size: 3, dur: '13.5s', delay: '3.2s' },
];

// Caída pausada y gradual (sin parpadeo) en los costados y suave en el centro
const ESTRELLAS_SUAVES = [
  { left: '5%', size: 10, dur: '15s', delay: '0s', sway: '16px', op: 0.65, color: '#fef3c7' },
  { left: '12%', size: 7, dur: '18s', delay: '4.5s', sway: '-14px', op: 0.5, color: '#ffffff' },
  { left: '19%', size: 8, dur: '16.5s', delay: '2.1s', sway: '18px', op: 0.52, color: '#fde68a' },
  { left: '34%', size: 6, dur: '20s', delay: '7.2s', sway: '-12px', op: 0.34, color: '#fffbeb' },
  { left: '52%', size: 6, dur: '21s', delay: '3.8s', sway: '12px', op: 0.32, color: '#fef3c7' },
  { left: '68%', size: 7, dur: '19s', delay: '9.4s', sway: '-15px', op: 0.36, color: '#ffffff' },
  { left: '82%', size: 8, dur: '17s', delay: '1.6s', sway: '16px', op: 0.52, color: '#fde68a' },
  { left: '89%', size: 9, dur: '15.5s', delay: '6.0s', sway: '-16px', op: 0.62, color: '#fef3c7' },
  { left: '95%', size: 7, dur: '18.5s', delay: '3.0s', sway: '14px', op: 0.55, color: '#ffffff' },
];

function EstrellaSuaveSvg({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 0L14.2 9.8L24 12L14.2 14.2L12 24L9.8 14.2L0 12L9.8 9.8L12 0Z"
        fill={color}
      />
    </svg>
  );
}

function MarcoTransparente({ url, imgClass }) {
  return (
    <>
      {/* ESCRITORIO: proporción original exacta sin estiramiento */}
      <div className="hidden md:block relative w-full h-full">
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 left-0 h-full w-auto max-w-none ' + imgClass}
          style={{ clipPath: 'inset(0 52% 0 0)' }}
        />
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 right-0 h-full w-auto max-w-none ' + imgClass}
          style={{ clipPath: 'inset(0 0 0 52%)' }}
        />
      </div>

      {/* CELULAR VERTICAL: medidas exactas arriba y abajo */}
      <div className="block md:hidden relative w-full h-full">
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 left-0 w-full h-auto ' + imgClass}
          style={{ clipPath: 'inset(0 0 70% 0)' }}
        />
        <img
          src={url}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute bottom-0 left-0 w-full h-auto ' + imgClass}
          style={{ clipPath: 'inset(28% 0 0 0)' }}
        />
      </div>
    </>
  );
}

export function CapaInferior({ media }) {
  const opacity = media?.pageBgOpacity ?? 0.92;
  const bgUrl = media?.pageBgUrl;

  return (
    <>
      <div
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top, var(--color-primary) 0%, var(--color-primary-dark) 72%)',
        }}
      />

      {/* CAPA INFERIOR: fondo de nubes */}
      {bgUrl && (
        <div
          className="fixed inset-0 -z-10 pointer-events-none overflow-hidden transition-opacity duration-500"
          style={{ opacity }}
        >
          <img
            src={bgUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 3, 34, 0.34) 0%, rgba(28, 5, 48, 0.16) 52%, rgba(18, 2, 30, 0.32) 100%)',
            }}
          />
        </div>
      )}

      {/* Polvo dorado suave subiendo desde las nubes */}
      {media?.particulasDoradas !== false && (
        <div className="fixed inset-0 -z-[5] pointer-events-none overflow-hidden">
          {CHISPAS.map((c, idx) => (
            <span
              key={idx}
              className="chispa-dorada"
              style={{
                left: c.left,
                bottom: c.bottom,
                width: c.size + 'px',
                height: c.size + 'px',
                '--dur': c.dur,
                '--delay': c.delay,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

export function CapaFrente({ media }) {
  if (media?.capaFrenteActiva === false || !media?.capaFrenteUrl) {
    return null;
  }

  const opacity = media?.capaFrenteOpacity ?? 0.98;
  const isFullscreen = media?.capaFrenteModo === 'pantalla-completa';
  const efectosActivos = media?.particulasDoradas !== false;

  const wrapperPos = isFullscreen
    ? 'fixed inset-0 z-[45]'
    : 'fixed top-16 md:top-[82px] left-0 right-0 bottom-0 z-30';

  return (
    <div
      className={
        wrapperPos +
        ' pointer-events-none select-none overflow-hidden transition-opacity duration-500'
      }
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Capa base de las flores con respiración lumínica muy lenta y gradual */}
      <div className="absolute inset-0">
        <MarcoTransparente
          url={media.capaFrenteUrl}
          imgClass={
            efectosActivos
              ? 'frente-base-suave'
              : 'drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]'
          }
        />
      </div>

      {/* Onda de luz dorada gradual recorriendo exclusivamente las flores y filigranas */}
      {efectosActivos && (
        <div className="absolute inset-0 capa-onda-luz">
          <MarcoTransparente
            url={media.capaFrenteUrl}
            imgClass="frente-reflejo-oro"
          />
        </div>
      )}

      {/* Halo de estrella viajera + lluvia gradual de estrellas finas */}
      {efectosActivos && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Estrella luminosa con halo suave que guía la onda de luz */}
          <span className="estrella-onda-viajera flex items-center justify-center">
            <EstrellaSuaveSvg size={18} color="#fffbeb" />
          </span>

          {/* Lluvia lenta y gradual de polvo estelar */}
          {ESTRELLAS_SUAVES.map((s, idx) => (
            <span
              key={'estrella-' + idx}
              className="estrella-cayendo-suave"
              style={{
                left: s.left,
                '--dur': s.dur,
                '--delay': s.delay,
                '--sway': s.sway,
                '--max-op': s.op,
              }}
            >
              <EstrellaSuaveSvg size={s.size} color={s.color} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\\n✅ Parche 5 aplicado: Onda de luz dorada gradual + brillo sedoso (sin parpadeo).');
console.log('👉 Revisa en http://localhost:5173 cómo pasa la onda de brillo sobre las flores.');
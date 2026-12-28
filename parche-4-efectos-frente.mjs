import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-4-efectos-' + new Date().toISOString().replace(/[:.]/g, '-')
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
  animation: shimmerSweep 4.5s ease-in-out infinite;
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

/* Partículas doradas ascendentes en el cielo (Capa Inferior) */
@keyframes dustRise {
  0% {
    transform: translateY(0) scale(0.8);
    opacity: 0;
  }
  20% {
    opacity: 0.75;
  }
  80% {
    opacity: 0.45;
  }
  100% {
    transform: translateY(-140px) scale(1.25);
    opacity: 0;
  }
}

.chispa-dorada {
  position: absolute;
  border-radius: 9999px;
  background: radial-gradient(circle, #fff3c4 0%, #e5b94c 55%, transparent 100%);
  box-shadow: 0 0 10px rgba(229, 185, 76, 0.85);
  animation: dustRise var(--dur, 9s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

/* Brillo metálico vivo en las flores y filigranas de la Capa Frente */
@keyframes ornamentGoldGlow {
  0%, 100% {
    filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.6)) brightness(1);
  }
  50% {
    filter: drop-shadow(0 0 16px rgba(243, 208, 120, 0.55))
            drop-shadow(0 8px 18px rgba(0, 0, 0, 0.55))
            brightness(1.14);
  }
}

.brillo-frente-dorado {
  animation: ornamentGoldGlow 5.5s ease-in-out infinite;
  will-change: filter;
}

/* Destellos titilantes de 4 puntas sobre las esquinas florales */
@keyframes sparkleTwinkle {
  0%, 100% {
    opacity: 0.1;
    transform: scale(0.45) rotate(0deg);
  }
  45% {
    opacity: 1;
    transform: scale(1.2) rotate(45deg);
  }
  65% {
    opacity: 0.4;
    transform: scale(0.75) rotate(70deg);
  }
}

.destello-flor {
  position: absolute;
  animation: sparkleTwinkle var(--dur, 3.6s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 8px rgba(255, 240, 175, 0.95));
}

/* Lluvia suave de estrellas cayendo en la Capa Frente */
@keyframes starFall {
  0% {
    transform: translate3d(0, -10vh, 0) rotate(0deg) scale(0.75);
    opacity: 0;
  }
  12% {
    opacity: var(--max-op, 0.9);
  }
  50% {
    transform: translate3d(var(--sway, 18px), 48vh, 0) rotate(140deg) scale(1.08);
    opacity: var(--max-op, 0.9);
  }
  88% {
    opacity: 0.65;
  }
  100% {
    transform: translate3d(calc(var(--sway, 18px) * -0.5), 108vh, 0) rotate(280deg) scale(0.65);
    opacity: 0;
  }
}

.estrella-cayendo {
  position: absolute;
  top: 0;
  animation: starFall var(--dur, 10s) linear infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 7px rgba(254, 240, 138, 0.9));
  will-change: transform, opacity;
}

/* Estrella fugaz sutil cruzando el marco superior */
@keyframes shootingStar {
  0%, 76% {
    transform: translate3d(0, 0, 0) rotate(28deg) scaleX(0.3);
    opacity: 0;
  }
  81% {
    opacity: 0.95;
  }
  92% {
    transform: translate3d(340px, 185px, 0) rotate(28deg) scaleX(1.1);
    opacity: 0.85;
  }
  100% {
    transform: translate3d(440px, 240px, 0) rotate(28deg) scaleX(0.4);
    opacity: 0;
  }
}

.estrella-fugaz {
  position: absolute;
  width: 110px;
  height: 2px;
  border-radius: 9999px;
  background: linear-gradient(90deg, transparent, rgba(253, 224, 71, 0.4), #fffbeb);
  box-shadow: 0 0 10px rgba(254, 240, 138, 0.95);
  animation: shootingStar var(--dur, 11s) ease-out infinite;
  animation-delay: var(--delay, 0s);
}
`,

  'src/ui/CapasEscenario.jsx': `
import React from 'react';

const CHISPAS = [
  { left: '12%', bottom: '8%', size: 4, dur: '8s', delay: '0s' },
  { left: '22%', bottom: '16%', size: 3, dur: '10s', delay: '2s' },
  { left: '34%', bottom: '6%', size: 5, dur: '9s', delay: '1.2s' },
  { left: '46%', bottom: '12%', size: 3, dur: '11s', delay: '3.5s' },
  { left: '54%', bottom: '7%', size: 4, dur: '8.5s', delay: '0.8s' },
  { left: '66%', bottom: '14%', size: 5, dur: '10.5s', delay: '2.6s' },
  { left: '78%', bottom: '10%', size: 3, dur: '9.5s', delay: '4.1s' },
  { left: '88%', bottom: '15%', size: 4, dur: '8.2s', delay: '1.8s' },
];

// Destellos fijos sobre las 4 esquinas de flores y filigranas doradas
const DESTELLOS_ESQUINAS = [
  // Superior izquierda
  { top: '3%', left: '3%', size: 15, dur: '3.4s', delay: '0.2s', color: '#fff7d6' },
  { top: '9%', left: '7%', size: 11, dur: '4.1s', delay: '1.7s', color: '#facc15' },
  { top: '14%', left: '2.5%', size: 10, dur: '3.8s', delay: '2.5s', color: '#fde68a' },
  // Superior derecha
  { top: '3.5%', right: '3.5%', size: 15, dur: '3.6s', delay: '0.9s', color: '#fff7d6' },
  { top: '9.5%', right: '7%', size: 11, dur: '4.3s', delay: '2.2s', color: '#facc15' },
  { top: '15%', right: '2.5%', size: 10, dur: '3.5s', delay: '0.4s', color: '#fde68a' },
  // Inferior izquierda (azucena y rosas)
  { bottom: '11%', left: '5%', size: 16, dur: '3.9s', delay: '0.6s', color: '#ffffff' },
  { bottom: '22%', left: '2.5%', size: 12, dur: '4.4s', delay: '1.9s', color: '#facc15' },
  { bottom: '6%', left: '12%', size: 13, dur: '3.3s', delay: '2.8s', color: '#fde68a' },
  // Inferior derecha (azucena y rosas)
  { bottom: '11%', right: '5%', size: 16, dur: '4.0s', delay: '1.1s', color: '#ffffff' },
  { bottom: '22%', right: '2.5%', size: 12, dur: '3.7s', delay: '2.4s', color: '#facc15' },
  { bottom: '6%', right: '12%', size: 13, dur: '3.5s', delay: '0.3s', color: '#fde68a' },
];

// Estrellas cayendo suavemente en la Capa Frente (más presentes en los costados y suaves al centro)
const ESTRELLAS_CAYENDO = [
  { left: '4%', size: 13, dur: '9.5s', delay: '0s', sway: '16px', op: 0.95, color: '#fef08a' },
  { left: '9%', size: 9, dur: '12s', delay: '3.2s', sway: '-14px', op: 0.8, color: '#ffffff' },
  { left: '14%', size: 11, dur: '10.5s', delay: '1.4s', sway: '20px', op: 0.9, color: '#facc15' },
  { left: '20%', size: 8, dur: '13.5s', delay: '5.5s', sway: '-18px', op: 0.65, color: '#fde68a' },
  { left: '29%', size: 7, dur: '14s', delay: '2.1s', sway: '14px', op: 0.5, color: '#fff7d6' },
  { left: '41%', size: 8, dur: '15s', delay: '6.8s', sway: '-12px', op: 0.45, color: '#fef08a' },
  { left: '56%', size: 7, dur: '14.5s', delay: '4.0s', sway: '15px', op: 0.45, color: '#ffffff' },
  { left: '70%', size: 8, dur: '13s', delay: '1.1s', sway: '-16px', op: 0.55, color: '#fde68a' },
  { left: '80%', size: 10, dur: '11.5s', delay: '4.9s', sway: '18px', op: 0.8, color: '#facc15' },
  { left: '86%', size: 12, dur: '10s', delay: '2.6s', sway: '-20px', op: 0.92, color: '#fef08a' },
  { left: '91%', size: 9, dur: '12.5s', delay: '6.1s', sway: '14px', op: 0.85, color: '#ffffff' },
  { left: '95%', size: 13, dur: '9.8s', delay: '0.7s', sway: '-16px', op: 0.95, color: '#facc15' },
  { left: '6%', size: 7, dur: '11s', delay: '7.4s', sway: '12px', op: 0.75, color: '#fff7d6' },
  { left: '93%', size: 8, dur: '11.8s', delay: '8.2s', sway: '-14px', op: 0.8, color: '#fde68a' },
];

function EstrellaSvg({ size, color }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z"
        fill={color}
      />
    </svg>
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

      {/* CAPA INFERIOR (Fondo de nubes / escenario detrás del texto) */}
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

  const imgEffectClass = efectosActivos
    ? 'brillo-frente-dorado'
    : 'drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]';

  return (
    <div
      className={
        wrapperPos +
        ' pointer-events-none select-none overflow-hidden transition-opacity duration-500'
      }
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* ESCRITORIO: proporción original exacta (sin estiramiento), anclando borde izquierdo y derecho */}
      <div className="hidden md:block relative w-full h-full">
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 left-0 h-full w-auto max-w-none ' + imgEffectClass}
          style={{ clipPath: 'inset(0 52% 0 0)' }}
        />
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 right-0 h-full w-auto max-w-none ' + imgEffectClass}
          style={{ clipPath: 'inset(0 0 0 52%)' }}
        />
      </div>

      {/* CELULAR VERTICAL: intacto con sus medidas exactas + brillo dorado */}
      <div className="block md:hidden relative w-full h-full">
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute top-0 left-0 w-full h-auto ' + imgEffectClass}
          style={{ clipPath: 'inset(0 0 70% 0)' }}
        />
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={'absolute bottom-0 left-0 w-full h-auto ' + imgEffectClass}
          style={{ clipPath: 'inset(28% 0 0 0)' }}
        />
      </div>

      {/* EFECTOS MÁGICOS EN LA CAPA FRENTE: Destellos en flores + Lluvia de estrellas + Fugaces */}
      {efectosActivos && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Destellos titilantes sobre las flores y hojas doradas */}
          {DESTELLOS_ESQUINAS.map((d, idx) => (
            <span
              key={'destello-' + idx}
              className="destello-flor"
              style={{
                top: d.top,
                bottom: d.bottom,
                left: d.left,
                right: d.right,
                '--dur': d.dur,
                '--delay': d.delay,
              }}
            >
              <EstrellaSvg size={d.size} color={d.color} />
            </span>
          ))}

          {/* Lluvia suave de estrellas cayendo */}
          {ESTRELLAS_CAYENDO.map((s, idx) => (
            <span
              key={'estrella-' + idx}
              className="estrella-cayendo"
              style={{
                left: s.left,
                '--dur': s.dur,
                '--delay': s.delay,
                '--sway': s.sway,
                '--max-op': s.op,
              }}
            >
              <EstrellaSvg size={s.size} color={s.color} />
            </span>
          ))}

          {/* Estrellas fugaces sutiles */}
          <span
            className="estrella-fugaz"
            style={{ top: '6%', left: '8%', '--dur': '11s', '--delay': '1.5s' }}
          />
          <span
            className="estrella-fugaz hidden md:block"
            style={{ top: '12%', left: '54%', '--dur': '14s', '--delay': '6.5s' }}
          />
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

// Actualizar suavemente la etiqueta en AdminPanelView para reflejar el nuevo efecto
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');
  if (adminCode.includes('Partículas doradas flotando')) {
    adminCode = adminCode.replace(
      'Partículas doradas flotando',
      'Brillo dorado y lluvia de estrellas'
    );
    fs.writeFileSync(adminPath, adminCode, 'utf8');
    console.log('✔ Etiqueta actualizada en: src/modules/AdminPanelView.jsx');
  }
}

console.log('\n✅ Parche 4 aplicado: proporción exacta en PC + brillo dorado y lluvia de estrellas en Capa Frente.');
console.log('👉 Recarga http://localhost:5173 para probarlo en PC y celular.');
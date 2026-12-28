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

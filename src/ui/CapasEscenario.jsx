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

export function CapaInferior({ media }) {
  const opacity = media?.pageBgOpacity ?? 0.92;
  const bgUrl = media?.pageBgUrl;

  return (
    <>
      {/* Base de color oscuro por si no hay foto o mientras carga */}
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
          {/* Velo sutil superior para que la lectura siempre sea nítida */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 3, 34, 0.34) 0%, rgba(28, 5, 48, 0.16) 52%, rgba(18, 2, 30, 0.32) 100%)',
            }}
          />
        </div>
      )}

      {/* Partículas doradas flotando detrás del texto */}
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

  // 'bajo-header' enmarca justo debajo del menú para no tapar el escudo ni botones;
  // 'pantalla-completa' coloca el marco desde el borde superior absoluto (z-[45])
  const wrapperPos = isFullscreen
    ? 'fixed inset-0 z-[45]'
    : 'fixed top-16 md:top-[82px] left-0 right-0 bottom-0 z-30';

  return (
    <div
      className={wrapperPos + ' pointer-events-none select-none overflow-hidden transition-opacity duration-500'}
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Escritorio / Tablet horizontal: encuadre exacto en las 4 esquinas */}
      <img
        src={media.capaFrenteUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="hidden md:block w-full h-full object-fill drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
      />

      {/* Celular vertical: separa rosas superiores y azucenas inferiores sin deformarlas */}
      <div className="block md:hidden relative w-full h-full">
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute top-0 left-0 w-full h-auto drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]"
          style={{ clipPath: 'inset(0 0 70% 0)' }}
        />
        <img
          src={media.capaFrenteUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute bottom-0 left-0 w-full h-auto drop-shadow-[0_-6px_18px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'inset(28% 0 0 0)' }}
        />
      </div>
    </div>
  );
}

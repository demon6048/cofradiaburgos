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

import React, { useEffect, useState } from 'react';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

// Estrellas muy definidas (4 y 5 puntas) distribuidas sin salirse de los bordes
const ESTRELLAS_DEFINIDAS = [
  { left: '5%', size: 14, tipo: 5, dur: '13s', delay: '0s', sway: '8px', op: 0.9, color: '#fde047' },
  { left: '11%', size: 11, tipo: 4, dur: '16s', delay: '4.2s', sway: '-7px', op: 0.8, color: '#fffbeb' },
  { left: '18%', size: 12, tipo: 5, dur: '14.5s', delay: '2.0s', sway: '9px', op: 0.82, color: '#facc15' },
  { left: '27%', size: 9, tipo: 4, dur: '18s', delay: '7.5s', sway: '-6px', op: 0.55, color: '#fef3c7' },
  { left: '39%', size: 10, tipo: 5, dur: '19s', delay: '3.4s', sway: '7px', op: 0.48, color: '#ffffff' },
  { left: '53%', size: 9, tipo: 4, dur: '20s', delay: '8.8s', sway: '-7px', op: 0.45, color: '#fde68a' },
  { left: '66%', size: 10, tipo: 5, dur: '17.5s', delay: '1.3s', sway: '8px', op: 0.52, color: '#fffbeb' },
  { left: '78%', size: 12, tipo: 4, dur: '15s', delay: '5.6s', sway: '-8px', op: 0.8, color: '#fde047' },
  { left: '85%', size: 13, tipo: 5, dur: '13.8s', delay: '2.7s', sway: '7px', op: 0.88, color: '#ffffff' },
  { left: '91%', size: 11, tipo: 4, dur: '15.5s', delay: '6.4s', sway: '-8px', op: 0.86, color: '#facc15' },
  { left: '8%', size: 9, tipo: 4, dur: '17s', delay: '9.2s', sway: '6px', op: 0.72, color: '#fef08a' },
  { left: '89%', size: 10, tipo: 5, dur: '16.2s', delay: '10.1s', sway: '-6px', op: 0.78, color: '#fffbeb' },
];

function EstrellaNitidaSvg({ size, tipo, color }) {
  if (tipo === 5) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 1.2L14.85 8.55L22.7 9.1L16.65 14.15L18.55 21.8L12 17.6L5.45 21.8L7.35 14.15L1.3 9.1L9.15 8.55L12 1.2Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="0.6"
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

export function CapaInferior({ media }) {
  const isMobile = useIsMobile();
  const opacity = media?.pageBgOpacity ?? 0.94;

  // Cada dispositivo carga ÚNICAMENTE su imagen dedicada
  const bgUrl = isMobile
    ? media?.pageBgMobileUrl || media?.pageBgDesktopUrl || media?.pageBgUrl
    : media?.pageBgDesktopUrl || media?.pageBgUrl;

  return (
    <>
      <div
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top, var(--color-primary) 0%, var(--color-primary-dark) 72%)',
        }}
      />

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
                'linear-gradient(180deg, rgba(20, 3, 34, 0.3) 0%, rgba(28, 5, 48, 0.14) 52%, rgba(18, 2, 30, 0.28) 100%)',
            }}
          />
        </div>
      )}
    </>
  );
}

export function CapaFrente({ media }) {
  const isMobile = useIsMobile();

  // Cada dispositivo carga ÚNICAMENTE su imagen transparente dedicada
  const frenteUrl = isMobile
    ? media?.capaFrenteMobileUrl || media?.capaFrenteDesktopUrl || media?.capaFrenteUrl
    : media?.capaFrenteDesktopUrl || media?.capaFrenteUrl;

  if (media?.capaFrenteActiva === false || !frenteUrl) {
    return null;
  }

  const opacity = media?.capaFrenteOpacity ?? 0.98;
  const isFullscreen = media?.capaFrenteModo === 'pantalla-completa';
  const efectosActivos = media?.particulasDoradas !== false;

  const wrapperPos = isFullscreen
    ? 'fixed inset-0 z-[45]'
    : 'fixed top-16 md:top-[82px] inset-x-0 bottom-0 z-30';

  return (
    <div
      className={
        wrapperPos +
        ' pointer-events-none select-none overflow-hidden transition-opacity duration-500'
      }
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Capa base transparente con proporción exacta (sin estiramientos ni recortes forzados) */}
      <img
        src={frenteUrl}
        alt=""
        referrerPolicy="no-referrer"
        className={
          'absolute inset-0 w-full h-full object-cover object-center ' +
          (efectosActivos
            ? 'frente-base-suave'
            : 'drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]')
        }
      />

      {/* Onda gradual de luz dorada sobre el diseño frontal */}
      {efectosActivos && (
        <div className="absolute inset-0 capa-onda-luz">
          <img
            src={frenteUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center frente-reflejo-oro"
          />
        </div>
      )}

      {/* Lluvia suave de estrellas muy definidas (sin bola de luz) */}
      {efectosActivos && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {ESTRELLAS_DEFINIDAS.map((s, idx) => (
            <span
              key={'star-' + idx}
              className="estrella-definida"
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
      )}
    </div>
  );
}

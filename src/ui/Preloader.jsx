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

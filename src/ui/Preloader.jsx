import React, { useEffect, useState } from 'react';
import { Sparkles, Volume2, VolumeX, Bell, ChevronRight } from 'lucide-react';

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
      {/* Campanilla ornamental al final de la cadena */}
      <path
        d="M11 402C11 394 15 389 22 389C29 389 33 394 33 402L37 411H7L11 402Z"
        fill="url(#oroCadena)"
      />
      <circle cx="22" cy="414" r="3.5" fill="#fff3b0" />
    </svg>
  );
}

export default function Preloader({ data, onStartWithMusic, onFinish }) {
  // 'esperando' (telón inicial) -> 'ceremonia' (secuencia con música) -> 'abriendo' (cortinas se abren)
  const [fase, setFase] = useState('esperando');
  const [progreso, setProgreso] = useState(0);

  const duracionMs = Math.max(4, Math.min(20, Number(data.media?.introDuracionSeg) || 9)) * 1000;
  const frase1 =
    data.media?.introFrase1 || 'Suenan las cadenas y el repique de la campanilla...';
  const frase2 =
    data.media?.introFrase2 || 'Con profunda fe, hoy adoramos a nuestro...';
  const frase3 = data.media?.introFrase3 || data.nombreNino || 'Niño Jesús "Rey Burguitos"';

  const iniciarCeremonia = () => {
    // Dispara la música en el mismo clic del usuario (100% permitido en móviles y PC)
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

  // Determinar qué acto poético mostrar durante la secuencia de adoración
  const acto = progreso < 34 ? 1 : progreso < 66 ? 2 : 3;
  const abriendo = fase === 'abriendo';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Cortina Izquierda (terciopelo morado imperial con filo dorado) */}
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

      {/* Capa central de luz, cadenas y contenido ceremonial */}
      <div
        className={
          'relative z-10 w-full h-full flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ' +
          (abriendo ? 'opacity-0 scale-105' : 'opacity-100 scale-100')
        }
      >
        {/* Rayos dorados divinos girando detrás del escudo */}
        <div
          className={
            'pointer-events-none absolute w-[540px] h-[540px] sm:w-[760px] sm:h-[760px] rounded-full rayos-divinos transition-opacity duration-1000 ' +
            (fase === 'ceremonia' ? 'opacity-100' : 'opacity-65')
          }
        />

        {/* Halo cálido central */}
        <div
          className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl"
          style={{
            background:
              fase === 'ceremonia'
                ? 'radial-gradient(circle, rgba(243,208,120,0.42) 0%, rgba(216,27,96,0.14) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(229,185,76,0.28) 0%, transparent 72%)',
          }}
        />

        {/* Cadenas ceremoniales doradas con campanillas en ambos costados */}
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

        {/* Escudo Institucional */}
        <div className="relative mb-5 animate-float-slow">
          <div className="absolute -inset-6 rounded-full bg-yellow-400/20 blur-2xl" />
          <img
            src={data.media.logoUrl}
            alt={data.nombre}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className={
              'relative object-contain drop-shadow-[0_0_28px_rgba(229,185,76,0.75)] transition-all duration-1000 ' +
              (fase === 'ceremonia'
                ? 'h-36 w-36 sm:h-48 sm:w-48 scale-105'
                : 'h-32 w-32 sm:h-44 sm:w-44')
            }
          />
        </div>

        {/* FASE 1: BIENVENIDA CON BOTÓN CEREMONIAL PARA ACTIVAR MÚSICA */}
        {fase === 'esperando' && (
          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center anim-frase-apoteosica">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-teal-300 mb-2 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              Portal Oficial • Festividad {data.anioFestividad}
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            </p>

            <h1 className="font-festiva text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)]">
              {data.nombre}
            </h1>

            <p className="font-virreinal italic text-lg sm:text-xl text-purple-100/90 mt-2">
              Del 05 al 09 de enero {data.anioFestividad} • {data.ciudad}
            </p>

            <div className="filigrana-dorada w-56 my-6" />

            <button
              type="button"
              onClick={iniciarCeremonia}
              className="btn-dorado btn-ceremonial-pulso px-7 py-4 rounded-2xl text-xs sm:text-sm uppercase tracking-[0.14em] flex items-center gap-2.5 shadow-2xl"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              Ingresar y Adorar al Rey Burguitos
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <p className="text-[11px] text-purple-200/75 mt-3">
              Activa el sonido para escuchar la melodía de adoración y abrir el portal
            </p>

            <button
              type="button"
              onClick={cerrarConCortinas}
              className="mt-5 text-[11px] uppercase tracking-widest text-purple-300/75 hover:text-yellow-300 flex items-center gap-1.5 transition"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Ingresar en silencio
            </button>
          </div>
        )}

        {/* FASE 2: SECUENCIA APOTEÓSICA DE ADORACIÓN CON LETRA Y MÚSICA */}
        {fase === 'ceremonia' && (
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center min-h-[210px] justify-between">
            <div className="min-h-[125px] flex flex-col items-center justify-center px-2">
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

            {/* Barra dorada ceremonial + opción para saltar */}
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
                className="mt-5 text-[11px] uppercase tracking-widest text-yellow-200/80 hover:text-yellow-300 flex items-center gap-1 transition"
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

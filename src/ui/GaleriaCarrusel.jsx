import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Maximize2,
  X,
  Camera,
  Sparkles,
} from 'lucide-react';

export default function GaleriaCarrusel({ fotos = [], titulo = 'Galería Fotográfica Oficial' }) {
  const lista = Array.isArray(fotos) ? fotos.filter((f) => f && f.url) : [];
  const [idx, setIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef(0);
  const thumbsRef = useRef(null);

  useEffect(() => {
    if (idx >= lista.length && lista.length > 0) {
      setIdx(0);
    }
  }, [lista.length, idx]);

  useEffect(() => {
    if (!autoPlay || lightboxOpen || lista.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % lista.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, lightboxOpen, lista.length]);

  // Centrar suavemente la miniatura activa
  useEffect(() => {
    const container = thumbsRef.current;
    if (!container) return;
    const activeThumb = container.children[idx];
    if (activeThumb && activeThumb.scrollIntoView) {
      activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [idx]);

  if (lista.length === 0) {
    return null;
  }

  const prevSlide = () => setIdx((prev) => (prev - 1 + lista.length) % lista.length);
  const nextSlide = () => setIdx((prev) => (prev + 1) % lista.length);
  const actual = lista[idx] || lista[0];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            Recuerdos y Postales
          </p>
          <h2 className="font-festiva text-2xl sm:text-3xl font-bold text-yellow-300 mt-1 flex items-center gap-2.5">
            <Camera className="w-6 h-6 text-yellow-300" />
            {titulo}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-purple-950/80 border border-yellow-500/35 text-xs font-mono text-yellow-200">
            {idx + 1} / {lista.length}
          </span>
          {lista.length > 1 && (
            <button
              type="button"
              onClick={() => setAutoPlay(!autoPlay)}
              className="p-2 rounded-xl bg-purple-950/80 border border-yellow-500/35 text-yellow-200 hover:border-yellow-400 transition"
              title={autoPlay ? 'Pausar carrusel' : 'Reproducir carrusel'}
            >
              {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="p-2 rounded-xl bg-purple-950/80 border border-teal-400/40 text-teal-200 hover:border-teal-300 transition"
            title="Ver en pantalla completa"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Marco principal del Carrusel (adaptable a fotos horizontales y verticales) */}
      <div className="glass-morado rounded-3xl p-3 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
        <div
          className="relative w-full h-[300px] sm:h-[430px] md:h-[500px] rounded-2xl overflow-hidden bg-[#12031f] border border-yellow-500/30 select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Fondo difuminado para que fotos verticales no dejen bordes negros feos en PC */}
          <img
            key={'bg-' + actual.url}
            src={actual.url}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
          />

          {/* Fotografía principal nítida sin recortar caras ni plumas */}
          <img
            key={'main-' + actual.url}
            src={actual.url}
            alt={actual.titulo || 'Foto de la cuadrilla'}
            referrerPolicy="no-referrer"
            onClick={() => setLightboxOpen(true)}
            className="relative z-10 w-full h-full object-contain cursor-zoom-in transition-all duration-500"
          />

          {/* Botones Izquierda / Derecha */}
          {lista.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Foto anterior"
                className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-yellow-400 hover:text-[#1c052b] text-yellow-200 border border-yellow-400/50 backdrop-blur-md flex items-center justify-center transition shadow-lg"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Foto siguiente"
                className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-yellow-400 hover:text-[#1c052b] text-yellow-200 border border-yellow-400/50 backdrop-blur-md flex items-center justify-center transition shadow-lg"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </>
          )}

          {/* Pie de foto elegante si tiene título */}
          {actual.titulo && (
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3.5 text-center">
              <p className="font-festiva text-xs sm:text-sm font-bold text-yellow-200 drop-shadow">
                {actual.titulo}
              </p>
            </div>
          )}
        </div>

        {/* Tira deslizable de miniaturas (soporta 20, 30 o más fotos ordenadamente) */}
        {lista.length > 1 && (
          <div
            ref={thumbsRef}
            className="mt-3 flex gap-2 overflow-x-auto pb-1.5 px-1"
            style={{ scrollbarWidth: 'thin' }}
          >
            {lista.map((foto, i) => {
              const active = i === idx;
              return (
                <button
                  key={foto.id || i}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={
                    'relative shrink-0 w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 transition-all ' +
                    (active
                      ? 'border-yellow-400 scale-105 shadow-[0_0_12px_rgba(229,185,76,0.5)]'
                      : 'border-purple-500/30 opacity-60 hover:opacity-100')
                  }
                >
                  <img
                    src={foto.url}
                    alt={foto.titulo || 'Miniatura ' + (i + 1)}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Lightbox Pantalla Completa */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-purple-950/90 border border-yellow-400/50 text-yellow-200 hover:bg-yellow-400 hover:text-[#1c052b] transition"
            aria-label="Cerrar pantalla completa"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[82vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {lista.length > 1 && (
              <button
                type="button"
                onClick={prevSlide}
                className="absolute left-1 sm:left-3 z-10 p-2.5 rounded-full bg-black/65 border border-yellow-400/50 text-yellow-200 hover:bg-yellow-400 hover:text-[#1c052b]"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={actual.url}
              alt={actual.titulo || 'Foto'}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl"
            />

            {lista.length > 1 && (
              <button
                type="button"
                onClick={nextSlide}
                className="absolute right-1 sm:right-3 z-10 p-2.5 rounded-full bg-black/65 border border-yellow-400/50 text-yellow-200 hover:bg-yellow-400 hover:text-[#1c052b]"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="mt-4 text-center">
            {actual.titulo && (
              <p className="font-festiva text-sm sm:text-base font-bold text-yellow-300">
                {actual.titulo}
              </p>
            )}
            <p className="text-xs text-purple-200/75 mt-1">
              Foto {idx + 1} de {lista.length}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

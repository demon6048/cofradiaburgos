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

const DEFAULT_CFG = {
  activo: true,
  titulo: 'Galería Fotográfica Oficial',
  ubicacion: 'abajo',
  intervaloSeg: 5,
  efecto: 'desvanecer',
  opacidadMarco: 0.78,
  opacidadFoto: 1,
  fondoDifuminado: true,
  autoPlay: true,
  ajuste: 'contain',
  altura: 'media',
  mostrarMiniaturas: true,
  mostrarControles: true,
  bordeDorado: true,
};

export default function GaleriaCarrusel({
  fotos = [],
  config = {},
  defaultTitulo = 'Galería Fotográfica Oficial',
}) {
  const cfg = { ...DEFAULT_CFG, ...(config || {}) };
  const lista = Array.isArray(fotos) ? fotos.filter((f) => f && f.url) : [];

  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [autoPlay, setAutoPlay] = useState(cfg.autoPlay !== false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const thumbsRef = useRef(null);

  useEffect(() => {
    setAutoPlay(cfg.autoPlay !== false);
  }, [cfg.autoPlay]);

  useEffect(() => {
    if (idx >= lista.length && lista.length > 0) {
      setIdx(0);
    }
  }, [lista.length, idx]);

  const intervaloMs = Math.max(2, Math.min(15, Number(cfg.intervaloSeg) || 5)) * 1000;

  useEffect(() => {
    if (!autoPlay || lightboxOpen || lista.length <= 1) return;
    const timer = setInterval(() => {
      setDir(1);
      setIdx((prev) => (prev + 1) % lista.length);
    }, intervaloMs);
    return () => clearInterval(timer);
  }, [autoPlay, lightboxOpen, lista.length, intervaloMs, idx]);

  // Centrar la miniatura activa SOLO dentro de la barra de miniaturas (jamás mueve la página)
  useEffect(() => {
    const container = thumbsRef.current;
    if (!container) return;
    const activeThumb = container.children[idx];
    if (!activeThumb) return;

    const targetLeft =
      activeThumb.offsetLeft - container.clientWidth / 2 + activeThumb.clientWidth / 2;

    if (typeof container.scrollTo === 'function') {
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    } else {
      container.scrollLeft = Math.max(0, targetLeft);
    }
  }, [idx]);

  // Teclado en pantalla completa
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setDir(1);
        setIdx((prev) => (prev + 1) % lista.length);
      }
      if (e.key === 'ArrowLeft') {
        setDir(-1);
        setIdx((prev) => (prev - 1 + lista.length) % lista.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, lista.length]);

  if (cfg.activo === false || lista.length === 0) {
    return null;
  }

  const prevSlide = () => {
    setDir(-1);
    setIdx((prev) => (prev - 1 + lista.length) % lista.length);
  };

  const nextSlide = () => {
    setDir(1);
    setIdx((prev) => (prev + 1) % lista.length);
  };

  const jumpTo = (target) => {
    setDir(target >= idx ? 1 : -1);
    setIdx(target);
  };

  const actual = lista[idx] || lista[0];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;
    // Solo cambiar foto si el gesto fue claramente horizontal (evita choques con el scroll vertical)
    if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
      if (diffX > 0) nextSlide();
      else prevSlide();
    }
  };

  const alturaClass =
    cfg.altura === 'compacta'
      ? 'h-[240px] sm:h-[340px] md:h-[400px]'
      : cfg.altura === 'grande'
      ? 'h-[360px] sm:h-[500px] md:h-[580px]'
      : 'h-[300px] sm:h-[430px] md:h-[500px]';

  const animClass =
    cfg.efecto === 'deslizar'
      ? dir >= 0
        ? 'anim-carrusel-slide-next'
        : 'anim-carrusel-slide-prev'
      : cfg.efecto === 'zoom'
      ? 'anim-carrusel-zoom'
      : cfg.efecto === 'voltear'
      ? 'anim-carrusel-flip'
      : cfg.efecto === 'ninguno'
      ? ''
      : 'anim-carrusel-fade';

  const opacidadMarco = Math.max(0, Math.min(1, Number(cfg.opacidadMarco ?? 0.78)));
  const opacidadFoto = Math.max(0.35, Math.min(1, Number(cfg.opacidadFoto ?? 1)));
  const fitClass = cfg.ajuste === 'cover' ? 'object-cover' : 'object-contain';
  const tituloFinal = (cfg.titulo || '').trim() || defaultTitulo;

  return (
    <section className="max-w-6xl w-full mx-auto px-4 sm:px-8 mt-12 overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            Recuerdos y Postales
          </p>
          <h2 className="font-festiva text-2xl sm:text-3xl font-bold text-yellow-300 mt-1 flex items-center gap-2.5">
            <Camera className="w-6 h-6 text-yellow-300 shrink-0" />
            <span className="truncate">{tituloFinal}</span>
          </h2>
        </div>

        {cfg.mostrarControles !== false && (
          <div className="flex items-center gap-2 shrink-0">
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
        )}
      </div>

      {/* Marco principal con transparencia configurable */}
      <div
        className={
          'rounded-3xl p-3 sm:p-4 transition-all max-w-full overflow-hidden ' +
          (cfg.bordeDorado !== false
            ? 'border border-yellow-400/40 shadow-[0_20px_50px_rgba(0,0,0,0.48)]'
            : 'border border-purple-500/20')
        }
        style={{
          background:
            'linear-gradient(145deg, rgba(42, 8, 72, ' +
            opacidadMarco +
            '), rgba(18, 3, 32, ' +
            Math.min(1, opacidadMarco + 0.08) +
            '))',
          backdropFilter: opacidadMarco > 0.08 ? 'blur(12px)' : 'none',
        }}
      >
        <div
          className={
            'relative w-full rounded-2xl overflow-hidden select-none ' +
            alturaClass +
            (cfg.bordeDorado !== false ? ' border border-yellow-500/30' : '')
          }
          style={{
            backgroundColor: 'rgba(18, 3, 31, ' + Math.max(0.05, opacidadMarco * 0.85) + ')',
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Fondo difuminado opcional para fotos verticales */}
          {cfg.fondoDifuminado !== false && (
            <img
              key={'bg-' + idx + '-' + actual.url}
              src={actual.url}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
            />
          )}

          {/* Fotografía principal con efecto de transición y opacidad configurable */}
          <div
            key={'slide-' + idx + '-' + actual.url}
            className={'relative z-10 w-full h-full ' + animClass}
          >
            <img
              src={actual.url}
              alt={actual.titulo || 'Foto de la cuadrilla'}
              referrerPolicy="no-referrer"
              onClick={() => setLightboxOpen(true)}
              style={{ opacity: opacidadFoto }}
              className={'w-full h-full cursor-zoom-in ' + fitClass}
            />
          </div>

          {/* Botones Izquierda / Derecha */}
          {cfg.mostrarControles !== false && lista.length > 1 && (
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

          {/* Pie de foto */}
          {actual.titulo && (
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3.5 text-center pointer-events-none">
              <p className="font-festiva text-xs sm:text-sm font-bold text-yellow-200 drop-shadow">
                {actual.titulo}
              </p>
            </div>
          )}
        </div>

        {/* Tira de miniaturas contenida (relative + scrollTo local, CERO descuadre de página) */}
        {cfg.mostrarMiniaturas !== false && lista.length > 1 && (
          <div
            ref={thumbsRef}
            className="relative mt-3 flex gap-2 overflow-x-auto pb-1.5 px-1 w-full max-w-full"
            style={{ scrollbarWidth: 'thin' }}
          >
            {lista.map((foto, i) => {
              const active = i === idx;
              return (
                <button
                  key={foto.id || i}
                  type="button"
                  onClick={() => jumpTo(i)}
                  className={
                    'relative shrink-0 w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 transition-all ' +
                    (active
                      ? 'border-yellow-400 shadow-[0_0_12px_rgba(229,185,76,0.55)] opacity-100'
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

      {/* Modal Pantalla Completa */}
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
              key={'lb-' + idx + '-' + actual.url}
              src={actual.url}
              alt={actual.titulo || 'Foto'}
              referrerPolicy="no-referrer"
              className={'max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl ' + animClass}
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

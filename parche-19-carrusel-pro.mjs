import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-19-carrusel-pro-' + new Date().toISOString().replace(/[:.]/g, '-')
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

const DEFAULT_GALERIA_CONFIG_BLOCK = `galeriaConfig: {
    activo: true,
    titulo: 'Galería Fotográfica Oficial',
    ubicacion: 'abajo', // 'arriba' | 'abajo'
    intervaloSeg: 5,
    efecto: 'desvanecer', // 'desvanecer' | 'deslizar' | 'zoom' | 'voltear' | 'ninguno'
    opacidadMarco: 0.78,
    opacidadFoto: 1,
    fondoDifuminado: true,
    autoPlay: true,
    ajuste: 'contain', // 'contain' | 'cover'
    altura: 'media', // 'compacta' | 'media' | 'grande'
    mostrarMiniaturas: true,
    mostrarControles: true,
    bordeDorado: true,
  },`;

// 1. Agregar galeriaConfig a src/config/cuadrillaConfig.js (sin tocar Programa 2027, Mayordomía ni Cuadrilla)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let cfg = fs.readFileSync(configPath, 'utf8');
  if (!cfg.includes('galeriaConfig:')) {
    if (/galeria:\s*\[[\s\S]*?\],/.test(cfg)) {
      cfg = cfg.replace(
        /(galeria:\s*\[[\s\S]*?\],)/,
        '$1\n\n  ' + DEFAULT_GALERIA_CONFIG_BLOCK
      );
    } else {
      cfg = cfg.replace(
        /catalogo:\s*\[/,
        'galeria: [],\n\n  ' + DEFAULT_GALERIA_CONFIG_BLOCK + '\n\n  catalogo: ['
      );
    }
    fs.writeFileSync(configPath, cfg, 'utf8');
    console.log('✔ Agregado galeriaConfig en: src/config/cuadrillaConfig.js');
  } else {
    console.log('ℹ galeriaConfig ya existía en: src/config/cuadrillaConfig.js');
  }
}

// 2. Parche quirúrgico en src/services/storageService.js para sincronizar galeriaConfig con Firebase
const storagePath = path.join(ROOT, 'src', 'services', 'storageService.js');
if (fs.existsSync(storagePath)) {
  backupIfExists('src/services/storageService.js');
  let storageCode = fs.readFileSync(storagePath, 'utf8');
  let changed = false;

  if (!storageCode.includes('galeriaConfig:')) {
    storageCode = storageCode.replace(
      /(galeria:\s*Array\.isArray\(partial\.galeria\)[\s\S]*?:\s*DEFAULT_CUADRILLA_CONFIG\.galeria\s*\|\|\s*\[\],)/,
      `$1\n    galeriaConfig: {\n      ...(DEFAULT_CUADRILLA_CONFIG.galeriaConfig || {}),\n      ...(partial.galeriaConfig || {}),\n    },`
    );
    storageCode = storageCode.replace(
      /(galeria:\s*Array\.isArray\(data\.galeria\)\s*\?\s*data\.galeria\s*:\s*\[\],)/,
      `$1\n      galeriaConfig: {\n        ...(DEFAULT_CUADRILLA_CONFIG.galeriaConfig || {}),\n        ...(data.galeriaConfig || {}),\n      },`
    );
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(storagePath, storageCode, 'utf8');
    console.log('✔ Sincronización de galeriaConfig agregada en: src/services/storageService.js');
  } else {
    console.log('ℹ storageService.js ya tenía galeriaConfig.');
  }
}

// 3. Blindar overflow-x: clip y agregar efectos del carrusel en src/styles/theme.css
const themePath = path.join(ROOT, 'src', 'styles', 'theme.css');
const CSS_START = '/* === PARCHE 19: CARRUSEL EFECTOS Y ANTI-DESCUADRE === */';
const CSS_END = '/* === FIN PARCHE 19 === */';
const extraCss = `${CSS_START}
html,
body,
#root {
  max-width: 100%;
  overflow-x: clip;
}

@keyframes carruselFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes carruselSlideNext {
  from {
    opacity: 0;
    transform: translate3d(42px, 0, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes carruselSlidePrev {
  from {
    opacity: 0;
    transform: translate3d(-42px, 0, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes carruselZoomIn {
  from {
    opacity: 0;
    transform: scale(1.09);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes carruselFlipIn {
  from {
    opacity: 0;
    transform: perspective(1000px) rotateY(16deg) scale(0.95);
  }
  to {
    opacity: 1;
    transform: perspective(1000px) rotateY(0deg) scale(1);
  }
}

.anim-carrusel-fade {
  animation: carruselFadeIn 0.65s ease-out both;
}

.anim-carrusel-slide-next {
  animation: carruselSlideNext 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.anim-carrusel-slide-prev {
  animation: carruselSlidePrev 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.anim-carrusel-zoom {
  animation: carruselZoomIn 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.anim-carrusel-flip {
  animation: carruselFlipIn 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
}
${CSS_END}`;

if (fs.existsSync(themePath)) {
  backupIfExists('src/styles/theme.css');
  let themeCss = fs.readFileSync(themePath, 'utf8');
  const markerRegex = new RegExp(
    CSS_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      '[\\s\\S]*?' +
      CSS_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  if (markerRegex.test(themeCss)) {
    themeCss = themeCss.replace(markerRegex, extraCss);
  } else {
    themeCss = themeCss.trimEnd() + '\n\n' + extraCss + '\n';
  }
  fs.writeFileSync(themePath, themeCss, 'utf8');
  console.log('✔ Actualizado: src/styles/theme.css');
} else {
  writeFileSafe('src/styles/theme.css', extraCss);
}

// 4. Reescribir src/ui/GaleriaCarrusel.jsx (sin scrollIntoView + soporte completo de configuración y efectos)
const galeriaCarruselCode = `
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
`;

writeFileSafe('src/ui/GaleriaCarrusel.jsx', galeriaCarruselCode);

// 5. Actualizar src/modules/InicioView.jsx para pasar galeriaConfig y soportar ubicación arriba/abajo
const inicioViewCode = `
import React, { useEffect, useState } from 'react';
import { Calendar, Users, Sparkles, Ticket, ArrowRight } from 'lucide-react';
import GaleriaCarrusel from '../ui/GaleriaCarrusel';

function getCountdown(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { dias: 0, horas: 0, min: 0, seg: 0 };
  }
  return {
    dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
    horas: Math.floor((diff / (1000 * 60 * 60)) % 24),
    min: Math.floor((diff / (1000 * 60)) % 60),
    seg: Math.floor((diff / 1000) % 60),
  };
}

export default function InicioView({ data, onNavigate }) {
  const [countdown, setCountdown] = useState(() => getCountdown(data.fechaInicioBaile));
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.media?.logoUrl]);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getCountdown(data.fechaInicioBaile));
    }, 1000);
    return () => clearInterval(id);
  }, [data.fechaInicioBaile]);

  const carruselArriba = data.galeriaConfig?.ubicacion === 'arriba';

  return (
    <div className="pb-12 overflow-x-clip">
      <section className="relative min-h-[82vh] flex items-center">
        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-14 w-full grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/75 border border-yellow-400/50 text-teal-300 text-xs font-semibold tracking-widest uppercase mb-5 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              {data.subtitulo} • {data.ciudad}
            </span>

            <h1 className="font-festiva text-3xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] leading-tight">
              {data.nombre}
            </h1>

            <p className="mt-4 text-purple-100 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              {data.lema}
            </p>

            <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto lg:mx-0">
              {[
                { label: 'Días', value: countdown.dias },
                { label: 'Horas', value: countdown.horas },
                { label: 'Min', value: countdown.min },
                { label: 'Seg', value: countdown.seg },
              ].map((item) => (
                <div
                  key={item.label}
                  className="glass-morado rounded-xl py-3 px-2 text-center"
                >
                  <div className="font-festiva text-xl sm:text-2xl font-bold text-yellow-300">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-purple-200/85">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <button
                onClick={() => onNavigate('programa')}
                className="btn-dorado px-6 py-3 rounded-xl text-sm uppercase tracking-wider flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Ver Programa {data.anioFestividad}
              </button>
              <button
                onClick={() => onNavigate('invitacion')}
                className="px-6 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider border border-teal-400/60 bg-purple-950/65 backdrop-blur-md text-teal-200 hover:bg-teal-500/25 flex items-center gap-2 transition"
              >
                <Ticket className="w-4 h-4" />
                Crear Invitación
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="glass-morado p-6 sm:p-8 rounded-3xl max-w-sm w-full text-center relative shadow-[0_0_50px_rgba(229,185,76,0.22)]">
              {data.media?.logoUrl && !logoFailed && (
                <img
                  key={data.media.logoUrl}
                  src={data.media.logoUrl}
                  alt={data.nombre}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-52 h-52 sm:w-64 sm:h-64 mx-auto object-contain animate-float-slow drop-shadow-[0_10px_25px_rgba(0,0,0,0.65)]"
                />
              )}
              <div className="mt-4 pt-4 border-t border-yellow-500/25">
                <p className="font-festiva text-yellow-300 font-bold tracking-wider">
                  FESTIVIDAD {data.anioFestividad}
                </p>
                <p className="text-xs text-purple-200/85 mt-1">
                  05 al 09 de Enero • {data.danzantes.length} integrantes registrados
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {carruselArriba && (
        <GaleriaCarrusel
          fotos={data.galeria}
          config={data.galeriaConfig}
          defaultTitulo={'Galería ' + data.nombre}
        />
      )}

      <section className="max-w-6xl mx-auto px-6 sm:px-10 mt-10 grid md:grid-cols-3 gap-6">
        {[
          {
            title: 'Programa Oficial ' + data.anioFestividad,
            desc: 'Del 05 al 09 de enero: misas, adoraciones al Rey Burguitos, visitas, locreadas y gran despedida.',
            icon: Calendar,
            tab: 'programa',
          },
          {
            title: 'Nuestra Cuadrilla',
            desc: 'Conoce a los Caporales, Guiadores, Corochanos, Turcos, Damas, Abanderados, Cargadoras y Danzantes de Pampa.',
            icon: Users,
            tab: 'cuadrilla',
          },
          {
            title: 'Creador de Invitaciones',
            desc: 'Personaliza y descarga al instante tu tarjeta oficial de invitación para compartir por WhatsApp.',
            icon: Ticket,
            tab: 'invitacion',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              onClick={() => onNavigate(card.tab)}
              className="glass-morado p-6 rounded-2xl text-left hover:border-yellow-400/70 transition group"
            >
              <div className="w-11 h-11 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-festiva text-lg font-bold text-yellow-200 group-hover:text-yellow-300">
                {card.title}
              </h3>
              <p className="text-sm text-purple-200/85 mt-2">{card.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-300">
                Explorar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </section>

      {!carruselArriba && (
        <GaleriaCarrusel
          fotos={data.galeria}
          config={data.galeriaConfig}
          defaultTitulo={'Galería ' + data.nombre}
        />
      )}
    </div>
  );
}
`;

writeFileSafe('src/modules/InicioView.jsx', inicioViewCode);

// 6. Parche quirúrgico en src/modules/AdminPanelView.jsx: agregar módulo de Configuración del Carrusel dentro de la pestaña Galería
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');

  const tabGaleriaRegex =
    /\{\/\* TAB 3: GALERÍA \/ CARRUSEL DE FOTOS \(20\+ FOTOS\) \*\/\}[\s\S]*?(?=\{\/\* TAB 4: GESTIÓN DE LA CUADRILLA)/;

  const newTabGaleria = `{/* TAB 3: GALERÍA / CARRUSEL DE FOTOS (20+ FOTOS) */}
      {tab === 'galeria' && (
        <div className="space-y-6">
          {/* MÓDULO DE CONFIGURACIÓN DEL CARRUSEL */}
          <div className="glass-morado rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-teal-300" />
                  Configuración del Carrusel (Efectos, Tiempo y Transparencia)
                </h3>
                <p className="text-xs text-purple-200/80 mt-0.5">
                  Personaliza cómo se ven y pasan tus fotos tanto en computadora como en celular. Recuerda pulsar <b>Guardar en Nube</b> al terminar.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-950/80 border border-yellow-500/35 text-xs font-semibold text-yellow-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.galeriaConfig?.activo !== false}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        activo: e.target.checked,
                      },
                    })
                  }
                  className="accent-yellow-400 w-4 h-4"
                />
                Mostrar carrusel en Inicio
              </label>
            </div>

            {/* Fila 1: Título, Efecto, Tiempo y Ubicación */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-yellow-200 font-semibold block mb-1.5">
                  Título del Carrusel
                </label>
                <input
                  type="text"
                  value={form.galeriaConfig?.titulo ?? 'Galería Fotográfica Oficial'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        titulo: e.target.value,
                      },
                    })
                  }
                  placeholder="Galería Fotográfica Oficial"
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-yellow-200 font-semibold block mb-1.5">
                  Efecto entre foto y foto
                </label>
                <select
                  value={form.galeriaConfig?.efecto || 'desvanecer'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        efecto: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                >
                  <option value="desvanecer">Desvanecimiento suave (Fade)</option>
                  <option value="deslizar">Deslizamiento lateral (Slide)</option>
                  <option value="zoom">Zoom cinematográfico</option>
                  <option value="voltear">Giro elegante 3D</option>
                  <option value="ninguno">Cambio instantáneo</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label className="text-yellow-200 font-semibold">Tiempo entre fotos</label>
                  <span className="font-mono text-teal-300 font-bold">
                    {form.galeriaConfig?.intervaloSeg ?? 5} seg
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="15"
                  step="1"
                  value={form.galeriaConfig?.intervaloSeg ?? 5}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        intervaloSeg: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-yellow-400 mt-1.5"
                />
              </div>

              <div>
                <label className="text-xs text-yellow-200 font-semibold block mb-1.5">
                  Ubicación en Inicio
                </label>
                <select
                  value={form.galeriaConfig?.ubicacion || 'abajo'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        ubicacion: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                >
                  <option value="arriba">Arriba (debajo de la portada)</option>
                  <option value="abajo">Abajo (debajo de las 3 tarjetas)</option>
                </select>
              </div>
            </div>

            {/* Fila 2: Transparencias, Encuadre y Tamaño */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-yellow-500/20">
              <div className="p-3 rounded-xl bg-purple-950/70 border border-yellow-500/25">
                <div className="flex items-center justify-between text-[11px] text-purple-200 mb-1.5">
                  <span className="font-semibold text-yellow-200">Opacidad del marco</span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.galeriaConfig?.opacidadMarco ?? 0.78) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={form.galeriaConfig?.opacidadMarco ?? 0.78}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        opacidadMarco: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-yellow-400"
                />
                <p className="text-[10px] text-purple-300/75 mt-1">
                  0% = marco transparente sobre el fondo
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/70 border border-yellow-500/25">
                <div className="flex items-center justify-between text-[11px] text-purple-200 mb-1.5">
                  <span className="font-semibold text-yellow-200">Opacidad de la foto</span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.galeriaConfig?.opacidadFoto ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="1"
                  step="0.05"
                  value={form.galeriaConfig?.opacidadFoto ?? 1}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        opacidadFoto: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-yellow-400"
                />
                <p className="text-[10px] text-purple-300/75 mt-1">
                  100% = foto totalmente nítida
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/70 border border-yellow-500/25">
                <label className="text-[11px] font-semibold text-yellow-200 block mb-1.5">
                  Encuadre de fotografías
                </label>
                <select
                  value={form.galeriaConfig?.ajuste || 'contain'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        ajuste: e.target.value,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                >
                  <option value="contain">Completa sin recortes (recomendado)</option>
                  <option value="cover">Llenar todo el marco (recorta bordes)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/70 border border-yellow-500/25">
                <label className="text-[11px] font-semibold text-yellow-200 block mb-1.5">
                  Altura del carrusel
                </label>
                <select
                  value={form.galeriaConfig?.altura || 'media'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      galeriaConfig: {
                        ...(form.galeriaConfig || {}),
                        altura: e.target.value,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                >
                  <option value="compacta">Compacta</option>
                  <option value="media">Media (equilibrada)</option>
                  <option value="grande">Grande (destacada)</option>
                </select>
              </div>
            </div>

            {/* Fila 3: Interruptores rápidos */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
              {[
                { key: 'autoPlay', label: 'Avance automático' },
                { key: 'fondoDifuminado', label: 'Fondo difuminado' },
                { key: 'mostrarMiniaturas', label: 'Tira de miniaturas' },
                { key: 'mostrarControles', label: 'Flechas y contador' },
                { key: 'bordeDorado', label: 'Borde dorado' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-purple-950/70 border border-purple-500/25 text-purple-100 cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={form.galeriaConfig?.[opt.key] !== false}
                    onChange={(e) =>
                      updateForm({
                        ...form,
                        galeriaConfig: {
                          ...(form.galeriaConfig || {}),
                          [opt.key]: e.target.checked,
                        },
                      })
                    }
                    className="accent-teal-400 w-4 h-4 shrink-0"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* ADMINISTRACIÓN DE FOTOS DEL CARRUSEL */}
          <div className="glass-morado rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <Camera className="w-5 h-5 text-teal-300" />
                Fotos del Carrusel ({(form.galeria || []).length} fotos cargadas)
              </h3>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Usa enlaces directos de Imgur (<code>https://i.imgur.com/...</code>) para mantener la página rapidísima en celulares y computadora.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-2xl bg-purple-950/75 border border-teal-400/35 space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-teal-300 block">
                  Carga rápida masiva (pega 20+ enlaces, uno por línea)
                </label>
                <textarea
                  rows={5}
                  value={bulkUrlsText}
                  onChange={(e) => setBulkUrlsText(e.target.value)}
                  placeholder={'https://i.imgur.com/foto1.jpg\\nhttps://i.imgur.com/foto2.jpg\\nhttps://i.imgur.com/foto3.jpg'}
                  className="w-full px-3 py-2 rounded-xl bg-purple-950 border border-teal-400/30 text-xs text-white font-mono"
                />
                <button
                  type="button"
                  onClick={agregarFotosMasivas}
                  className="btn-dorado w-full py-2.5 rounded-xl text-xs uppercase flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Agregar todos los enlaces al carrusel
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/75 border border-yellow-500/30 space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-yellow-300 block">
                  Agregar una foto con descripción
                </label>
                <input
                  type="text"
                  value={nuevaFotoUrl}
                  onChange={(e) => setNuevaFotoUrl(e.target.value)}
                  placeholder="https://i.imgur.com/ejemplo.jpg"
                  className="w-full px-3 py-2 rounded-xl bg-purple-950 border border-yellow-500/30 text-xs text-white"
                />
                <input
                  type="text"
                  value={nuevaFotoTitulo}
                  onChange={(e) => setNuevaFotoTitulo(e.target.value)}
                  placeholder="Título o pie de foto (opcional)"
                  className="w-full px-3 py-2 rounded-xl bg-purple-950 border border-yellow-500/30 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={agregarFotoGaleria}
                  className="w-full py-2.5 rounded-xl bg-teal-500/20 border border-teal-400/45 text-teal-200 hover:bg-teal-500/30 text-xs font-bold uppercase flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Sumar esta foto
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
              {(form.galeria || []).map((f, index) => (
                <div
                  key={f.id || index}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
                >
                  <span className="text-[11px] font-mono text-yellow-300 w-6 text-center shrink-0">
                    #{index + 1}
                  </span>
                  <PreviewImg
                    src={f.url}
                    alt={f.titulo || 'Foto'}
                    className="w-20 h-14 rounded-lg border border-yellow-400/35 shrink-0"
                  />
                  <div className="flex-1 grid sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={f.url}
                      onChange={(e) => actualizarFotoGaleria(f.id, 'url', e.target.value)}
                      onBlur={(e) =>
                        actualizarFotoGaleria(f.id, 'url', normalizeImgurUrl(e.target.value))
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={f.titulo || ''}
                      onChange={(e) => actualizarFotoGaleria(f.id, 'titulo', e.target.value)}
                      placeholder="Pie de foto (opcional)"
                      className="px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-purple-100"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0 justify-end">
                    <button
                      type="button"
                      onClick={() => moverFotoGaleria(index, -1)}
                      disabled={index === 0}
                      className="p-1.5 text-yellow-200 hover:bg-purple-800 rounded-lg disabled:opacity-30"
                      title="Subir"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moverFotoGaleria(index, 1)}
                      disabled={index === (form.galeria || []).length - 1}
                      className="p-1.5 text-yellow-200 hover:bg-purple-800 rounded-lg disabled:opacity-30"
                      title="Bajar"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarFotoGaleria(f.id)}
                      className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg"
                      title="Eliminar foto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {(form.galeria || []).length === 0 && (
                <div className="p-8 rounded-xl border border-dashed border-yellow-500/30 text-center text-xs text-purple-200/75">
                  Aún no hay fotos en el carrusel. Pega tus 20+ enlaces de Imgur arriba y presiona <b>"Agregar todos los enlaces al carrusel"</b>.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      `;

  if (tabGaleriaRegex.test(adminCode)) {
    adminCode = adminCode.replace(tabGaleriaRegex, newTabGaleria);
    fs.writeFileSync(adminPath, adminCode, 'utf8');
    console.log('✔ Módulo de configuración del carrusel agregado en: src/modules/AdminPanelView.jsx');
  } else {
    console.warn('⚠ No se encontró TAB 3 en AdminPanelView.jsx. Verifica que hayas aplicado el Parche 18 antes.');
  }
}

console.log('\n✅ Parche 19 aplicado: Descuadre lateral corregido + Módulo de configuración del carrusel listo.');
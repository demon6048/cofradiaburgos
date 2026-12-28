import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-14-precarga-apoteosica-' + new Date().toISOString().replace(/[:.]/g, '-')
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

// Crear carpeta public/audio para que guardes ahí tu archivo MP3
ensureDir(path.join(ROOT, 'public', 'audio'));

// 1. Inyectar campos de música y frases de entrada en src/config/cuadrillaConfig.js
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');

  if (!configContent.includes('musicaUrl:')) {
    configContent = configContent.replace(
      /programaPdfUrl:\s*'[^']*',/,
      `programaPdfUrl: '',
    // Música de Adoración y Textos de la Entrada Apoteósica
    musicaUrl: '/audio/adoracion.mp3',
    musicaTitulo: 'Adoración al Niño Jesús "Rey Burguitos"',
    introFrase1: 'Suenan las cadenas y el repique de la campanilla...',
    introFrase2: 'Con profunda fe, hoy adoramos a nuestro...',
    introFrase3: 'Niño Jesús "Rey Burguitos"',
    introDuracionSeg: 9,`
    );
    fs.writeFileSync(configPath, configContent, 'utf8');
    console.log('✔ Agregados campos de música y precarga en: src/config/cuadrillaConfig.js');
  }
}

// 2. Agregar bloque editable de Música y Frases de Precarga en AdminPanelView.jsx
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');

  if (!adminCode.includes('Music,')) {
    adminCode = adminCode.replace('Sparkles,', 'Sparkles,\n  Music,');
  }

  if (!adminCode.includes('form.media.musicaUrl')) {
    const musicCard = `
          {/* Música de Adoración y Frases de la Precarga Apoteósica */}
          <div className="glass-morado rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <Music className="w-5 h-5 text-teal-300" />
                Música de Adoración y Pantalla de Precarga
              </h3>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Coloca tu archivo MP3 en <b>public/audio/adoracion.mp3</b> o pega una URL directa de audio (.mp3) y personaliza las 3 frases de entrada.
              </p>
            </div>

            <div className="grid md:grid-cols-12 gap-3.5">
              <div className="md:col-span-5">
                <label className="text-xs text-purple-200 block mb-1">Ruta o URL del audio MP3</label>
                <input
                  type="text"
                  value={form.media.musicaUrl ?? '/audio/adoracion.mp3'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, musicaUrl: e.target.value },
                    })
                  }
                  placeholder="/audio/adoracion.mp3"
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                />
              </div>

              <div className="md:col-span-5">
                <label className="text-xs text-purple-200 block mb-1">Título visible en el reproductor</label>
                <input
                  type="text"
                  value={form.media.musicaTitulo ?? 'Adoración al Niño Jesús "Rey Burguitos"'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, musicaTitulo: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs text-purple-200 block mb-1">Duración (seg)</label>
                <input
                  type="number"
                  min="4"
                  max="20"
                  value={form.media.introDuracionSeg ?? 9}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, introDuracionSeg: Number(e.target.value) || 9 },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3.5">
              <div>
                <label className="text-xs text-yellow-200 block mb-1">Frase 1 (Inicio / Cadenas)</label>
                <input
                  type="text"
                  value={form.media.introFrase1 ?? 'Suenan las cadenas y el repique de la campanilla...'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, introFrase1: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/30 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-yellow-200 block mb-1">Frase 2 (Adoración)</label>
                <input
                  type="text"
                  value={form.media.introFrase2 ?? 'Con profunda fe, hoy adoramos a nuestro...'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, introFrase2: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/30 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-yellow-200 block mb-1">Frase 3 (Clímax / El Niño)</label>
                <input
                  type="text"
                  value={form.media.introFrase3 ?? 'Niño Jesús "Rey Burguitos"'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, introFrase3: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/30 text-xs text-white"
                />
              </div>
            </div>
          </div>`;

    const tab2Regex = /(\s*<\/div>\s*\)\}\s*\{\/\* TAB 2: 3 MODELOS DE INVITACIÓN)/;
    if (tab2Regex.test(adminCode)) {
      adminCode = adminCode.replace(tab2Regex, '\n' + musicCard + '$1');
      fs.writeFileSync(adminPath, adminCode, 'utf8');
      console.log('✔ Agregado editor de Música y Precarga en: src/modules/AdminPanelView.jsx');
    } else {
      console.warn('⚠ No se encontró el ancla en AdminPanelView.jsx (la música igual funcionará con cuadrillaConfig.js).');
    }
  }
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

html,
body {
  max-width: 100%;
  overflow-x: hidden;
}

body {
  font-family: 'Montserrat', system-ui, sans-serif;
  background-color: var(--color-primary-dark);
  color: #f8f5ff;
}

.font-festiva {
  font-family: 'Cinzel', Georgia, serif;
}

.font-caligrafia {
  font-family: 'Great Vibes', cursive;
}

.font-virreinal {
  font-family: 'Cormorant Garamond', Georgia, serif;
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
  animation: shimmerSweep 5.5s ease-in-out infinite;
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

/* 1. Respiración lumínica gradual en la Capa Frente */
@keyframes respiroDoradoSuave {
  0%, 100% {
    filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.58)) brightness(0.97) saturate(0.98);
  }
  50% {
    filter: drop-shadow(0 4px 18px rgba(229, 185, 76, 0.24))
            drop-shadow(0 8px 18px rgba(0, 0, 0, 0.52))
            brightness(1.06)
            saturate(1.06);
  }
}

.frente-base-suave {
  animation: respiroDoradoSuave 12s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  will-change: filter;
}

/* 2. Onda de luz dorada gradual recorriendo las flores */
@keyframes ondaLuzDorada {
  0% {
    -webkit-mask-position: 100% 100%;
    mask-position: 100% 100%;
  }
  78% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
  100% {
    -webkit-mask-position: 0% 0%;
    mask-position: 0% 0%;
  }
}

.capa-onda-luz {
  mix-blend-mode: screen;
  opacity: 0.68;
  -webkit-mask-image: linear-gradient(
    125deg,
    transparent 35%,
    rgba(0, 0, 0, 0.25) 44%,
    rgba(0, 0, 0, 0.92) 50%,
    rgba(0, 0, 0, 0.25) 56%,
    transparent 65%
  );
  mask-image: linear-gradient(
    125deg,
    transparent 35%,
    rgba(0, 0, 0, 0.25) 44%,
    rgba(0, 0, 0, 0.92) 50%,
    rgba(0, 0, 0, 0.25) 56%,
    transparent 65%
  );
  -webkit-mask-size: 300% 300%;
  mask-size: 300% 300%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  animation: ondaLuzDorada 11s cubic-bezier(0.37, 0, 0.63, 1) infinite;
}

.frente-reflejo-oro {
  filter: brightness(1.6) contrast(1.06) sepia(0.28) saturate(1.5);
}

/* 3. Caída sedosa de estrellas definidas */
@keyframes estrellaDefinidaCaida {
  0% {
    transform: translate3d(0, -6vh, 0) rotate(0deg) scale(0.75);
    opacity: 0;
  }
  18% {
    opacity: var(--max-op, 0.85);
  }
  52% {
    transform: translate3d(var(--sway, 10px), 48vh, 0) rotate(120deg) scale(1);
    opacity: var(--max-op, 0.85);
  }
  84% {
    opacity: 0.45;
  }
  100% {
    transform: translate3d(calc(var(--sway, 10px) * -0.4), 104vh, 0) rotate(240deg) scale(0.7);
    opacity: 0;
  }
}

.estrella-definida {
  position: absolute;
  top: 0;
  animation: estrellaDefinidaCaida var(--dur, 14s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
  filter: drop-shadow(0 0 2px rgba(254, 240, 138, 0.85));
  will-change: transform, opacity;
}

/* === ANIMACIONES DE LA PRECARGA APOTEÓSICA DE ADORACIÓN === */

/* Rayos dorados giratorios (resplandor divino) */
@keyframes girarRayos {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rayos-divinos {
  background: repeating-conic-gradient(
    from 0deg,
    rgba(243, 208, 120, 0.16) 0deg 8deg,
    transparent 8deg 22.5deg
  );
  -webkit-mask-image: radial-gradient(circle, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.3) 48%, transparent 72%);
  mask-image: radial-gradient(circle, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.3) 48%, transparent 72%);
  animation: girarRayos 42s linear infinite;
}

/* Cadenas doradas meciendo al compás de la adoración */
@keyframes mecerCadena {
  0%, 100% { transform: rotate(-2.5deg); }
  50% { transform: rotate(2.5deg); }
}

.cadena-adoracion {
  transform-origin: top center;
  animation: mecerCadena 3.6s ease-in-out infinite;
  filter: drop-shadow(0 0 8px rgba(229, 185, 76, 0.45));
}

.cadena-adoracion-rapida {
  transform-origin: top center;
  animation: mecerCadena 1.6s ease-in-out infinite;
  filter: drop-shadow(0 0 14px rgba(253, 224, 71, 0.8));
}

/* Aparición cinematográfica de las frases de adoración */
@keyframes fraseEntrada {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.96);
    filter: blur(4px);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

.anim-frase-apoteosica {
  animation: fraseEntrada 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* Pulso ceremonial para el botón de entrada */
@keyframes pulsoCeremonial {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(229, 185, 76, 0.55), 0 10px 28px rgba(229, 185, 76, 0.35);
  }
  50% {
    box-shadow: 0 0 0 12px rgba(229, 185, 76, 0), 0 12px 34px rgba(229, 185, 76, 0.55);
  }
}

.btn-ceremonial-pulso {
  animation: pulsoCeremonial 2.4s ease-in-out infinite;
}

/* Barras del ecualizador del reproductor flotante */
@keyframes eqBar {
  0%, 100% { height: 28%; }
  50% { height: 100%; }
}

.eq-bar-1 { animation: eqBar 0.75s ease-in-out infinite; }
.eq-bar-2 { animation: eqBar 0.55s ease-in-out infinite 0.15s; }
.eq-bar-3 { animation: eqBar 0.85s ease-in-out infinite 0.3s; }
`,

  'src/ui/Preloader.jsx': `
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
`,

  'src/ui/ReproductorFlotante.jsx': `
import React from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export default function ReproductorFlotante({
  isPlaying,
  titulo,
  audioError,
  onToggle,
}) {
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <button
        type="button"
        onClick={onToggle}
        title={isPlaying ? 'Pausar música de adoración' : 'Reproducir música de adoración'}
        className={
          'group flex items-center gap-2.5 pl-3 pr-3.5 py-2.5 rounded-full border backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all ' +
          (isPlaying
            ? 'bg-[#2a0746]/90 border-yellow-400/75 text-yellow-200'
            : 'bg-[#170426]/85 border-yellow-500/35 text-purple-200 hover:border-yellow-400')
        }
      >
        <span
          className={
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0 ' +
            (isPlaying
              ? 'bg-gradient-to-br from-yellow-300 to-amber-500 text-[#1c052b]'
              : 'bg-purple-900/90 text-yellow-300')
          }
        >
          {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </span>

        <div className="text-left leading-tight hidden sm:block max-w-[180px]">
          <p className="text-[10px] uppercase tracking-widest text-teal-300 font-bold flex items-center gap-1">
            <Music className="w-3 h-3" />
            {isPlaying ? 'Sonando ahora' : audioError ? 'Sin archivo MP3' : 'Música pausada'}
          </p>
          <p className="text-[11px] font-semibold text-white truncate">
            {titulo || 'Adoración al Rey Burguitos'}
          </p>
        </div>

        {/* Barras animadas cuando suena la melodía */}
        {isPlaying && (
          <span className="flex items-end gap-0.5 h-3.5 w-3.5">
            <span className="w-1 bg-yellow-300 rounded-full eq-bar-1" />
            <span className="w-1 bg-teal-300 rounded-full eq-bar-2" />
            <span className="w-1 bg-yellow-400 rounded-full eq-bar-3" />
          </span>
        )}
      </button>
    </div>
  );
}
`,

  'src/App.jsx': `
import React, { useEffect, useRef, useState } from 'react';
import {
  loadCuadrillaData,
  subscribeCuadrillaCloud,
  saveCuadrillaDataCloud,
  resetCuadrillaDataCloud,
} from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
import ReproductorFlotante from './ui/ReproductorFlotante';
import { CapaInferior, CapaFrente } from './ui/CapasEscenario';
import InicioView from './modules/InicioView';
import ProgramaView from './modules/ProgramaView';
import HistoriaView from './modules/HistoriaView';
import MayordomiaView from './modules/MayordomiaView';
import CuadrillaView from './modules/CuadrillaView';
import ActividadesView from './modules/ActividadesView';
import CatalogoView from './modules/CatalogoView';
import AdminPanelView from './modules/AdminPanelView';
import InvitacionCanvas from './canvas/InvitacionCanvas';

export default function App() {
  const [data, setData] = useState(() => loadCuadrillaData());
  const [cloudStatus, setCloudStatus] = useState({
    state: 'conectando',
    message: 'Conectando a Firebase...',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inicio');

  // Audio persistente de Adoración (sigue sonando cuando se abre el telón)
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const musicaSrc = data.media?.musicaUrl || '/audio/adoracion.mp3';

  useEffect(() => {
    const unsubscribe = subscribeCuadrillaCloud(
      (cloudData) => setData(cloudData),
      (status) => setCloudStatus(status)
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', data.theme.primary);
    root.style.setProperty('--color-primary-dark', data.theme.primaryDark);
    root.style.setProperty('--color-gold', data.theme.gold);
    root.style.setProperty('--color-accent', data.theme.accent);
    if (data.theme.magenta) {
      root.style.setProperty('--color-magenta', data.theme.magenta);
    }
    document.title = data.nombre + ' | Negritos de Huánuco';
  }, [data]);

  // Favicon dinámico
  useEffect(() => {
    const logo = data.media?.logoUrl;
    if (!logo) return;

    const applyFavicon = (href, type) => {
      let link = document.querySelector("link[rel='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      if (type) link.type = type;
      link.href = href;

      let apple = document.querySelector("link[rel='apple-touch-icon']");
      if (!apple) {
        apple = document.createElement('link');
        apple.rel = 'apple-touch-icon';
        document.head.appendChild(apple);
      }
      apple.href = href;
    };

    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => {
      const mime = logo.startsWith('data:image/webp')
        ? 'image/webp'
        : logo.startsWith('data:image/jpeg')
        ? 'image/jpeg'
        : 'image/png';
      applyFavicon(logo, mime);
    };
    probe.onerror = () => {
      applyFavicon('/favicon.svg', 'image/svg+xml');
    };
    probe.src = logo;
  }, [data.media?.logoUrl]);

  // Iniciar música sincronizada al gesto del usuario en el telón de precarga
  const iniciarMusicaAdoracion = () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError(false);
    el.volume = 0.78;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError(true);
        });
    }
  };

  const toggleMusica = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      iniciarMusicaAdoracion();
    }
  };

  const handleSave = async (nextData) => {
    setData(nextData);
    return await saveCuadrillaDataCloud(nextData);
  };

  const handleReset = async () => {
    const { data: base, res } = await resetCuadrillaDataCloud();
    setData(base);
    return { data: base, res };
  };

  const renderView = () => {
    switch (activeTab) {
      case 'inicio':
        return <InicioView data={data} onNavigate={setActiveTab} />;
      case 'programa':
        return <ProgramaView data={data} />;
      case 'historia':
        return <HistoriaView data={data} />;
      case 'mayordomia':
        return <MayordomiaView data={data} />;
      case 'cuadrilla':
        return <CuadrillaView data={data} />;
      case 'actividades':
        return <ActividadesView data={data} />;
      case 'catalogo':
        return <CatalogoView data={data} />;
      case 'invitacion':
        return <InvitacionCanvas data={data} />;
      case 'admin':
        return (
          <AdminPanelView
            data={data}
            cloudStatus={cloudStatus}
            onSave={handleSave}
            onReset={handleReset}
          />
        );
      default:
        return <InicioView data={data} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Elemento de audio global (no se corta al cerrarse la precarga) */}
      <audio
        ref={audioRef}
        src={musicaSrc}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAudioError(true);
        }}
      />

      <CapaInferior media={data.media} />

      {loading && (
        <Preloader
          data={data}
          onStartWithMusic={iniciarMusicaAdoracion}
          onFinish={() => setLoading(false)}
        />
      )}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1 relative z-10">{renderView()}</main>
      <div className="relative z-10">
        <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
      </div>

      <CapaFrente media={data.media} />

      {!loading && (
        <ReproductorFlotante
          isPlaying={isPlaying}
          titulo={data.media?.musicaTitulo}
          audioError={audioError}
          onToggle={toggleMusica}
        />
      )}
    </div>
  );
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 14 aplicado: Precarga apoteósica con cadenas doradas, telón ceremonial y música de adoración.');
console.log('👉 Copia tu archivo MP3 en: public/audio/adoracion.mp3');
console.log('👉 O pega una URL de MP3 en Panel de Control -> Música de Adoración.');
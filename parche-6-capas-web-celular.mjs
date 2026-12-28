import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-6-web-celular-' + new Date().toISOString().replace(/[:.]/g, '-')
);

const MOBILE_FONDO = 'https://i.imgur.com/zjDAPys.png';
const MOBILE_FRENTE = 'https://i.imgur.com/n1x3onb.png';
const DESKTOP_FONDO = 'https://i.imgur.com/s7kHJWr.png';
const DESKTOP_FRENTE = 'https://i.imgur.com/J8lblxj.png';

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

// 1. Actualizar el bloque media en cuadrillaConfig.js (sin tocar Programa 2027, Mayordomía ni Cuadrilla)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');
  const newMediaBlock = `media: {
    logoUrl: '/images/logo-cuadrilla.png',
    // Versión Web (Computadora)
    pageBgDesktopUrl: '${DESKTOP_FONDO}',
    capaFrenteDesktopUrl: '${DESKTOP_FRENTE}',
    // Versión Celular (Móvil)
    pageBgMobileUrl: '${MOBILE_FONDO}',
    capaFrenteMobileUrl: '${MOBILE_FRENTE}',
    // Ajustes generales de capas y efectos
    pageBgOpacity: 0.94,
    capaFrenteOpacity: 0.98,
    capaFrenteActiva: true,
    capaFrenteModo: 'bajo-header', // 'bajo-header' | 'pantalla-completa'
    particulasDoradas: true,
    // Compatibilidad e Invitaciones
    heroBgUrl: '${DESKTOP_FONDO}',
    invitacionBgUrl: '${MOBILE_FONDO}',
    programaPdfUrl: '',
  },`;

  if (/media:\s*\{[\s\S]*?\},/.test(configContent)) {
    configContent = configContent.replace(/media:\s*\{[\s\S]*?\},/, newMediaBlock);
    fs.writeFileSync(configPath, configContent, 'utf8');
    console.log('✔ Actualizado bloque media en: src/config/cuadrillaConfig.js');
  } else {
    console.warn('⚠ No se encontró el bloque media en src/config/cuadrillaConfig.js');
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

/* 1. Respiración lumínica gradual en la Capa Frente (sin parpadeos) */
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

/* 2. Onda de luz dorada gradual recorriendo las flores y filigranas */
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

/* 3. Caída sedosa de estrellas muy definidas (sin halos borrosos) */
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
`,

  'src/ui/CapasEscenario.jsx': `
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
`,

  'src/services/storageService.js': `
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v4';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
const MEDIA_KEYS = [
  'logoUrl',
  'heroBgUrl',
  'pageBgDesktopUrl',
  'capaFrenteDesktopUrl',
  'pageBgMobileUrl',
  'capaFrenteMobileUrl',
  'invitacionBgUrl',
];

function mergeWithDefaults(partial = {}) {
  const incomingMedia = partial.media || {};
  const mergedMedia = { ...DEFAULT_CUADRILLA_CONFIG.media, ...incomingMedia };

  // Migrar automáticamente documentos antiguos a las 4 capas Web/Celular
  if (!incomingMedia.pageBgDesktopUrl) {
    mergedMedia.pageBgDesktopUrl = DEFAULT_CUADRILLA_CONFIG.media.pageBgDesktopUrl;
  }
  if (!incomingMedia.capaFrenteDesktopUrl) {
    mergedMedia.capaFrenteDesktopUrl = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteDesktopUrl;
  }
  if (!incomingMedia.pageBgMobileUrl) {
    mergedMedia.pageBgMobileUrl = DEFAULT_CUADRILLA_CONFIG.media.pageBgMobileUrl;
  }
  if (!incomingMedia.capaFrenteMobileUrl) {
    mergedMedia.capaFrenteMobileUrl = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteMobileUrl;
  }

  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
    media: mergedMedia,
    theme: { ...DEFAULT_CUADRILLA_CONFIG.theme, ...(partial.theme || {}) },
  };
}

export function loadCuadrillaData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUADRILLA_CONFIG;
    return mergeWithDefaults(JSON.parse(raw));
  } catch (err) {
    console.warn('No se pudo leer caché local, usando base:', err);
    return DEFAULT_CUADRILLA_CONFIG;
  }
}

export function saveCuadrillaDataLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Caché local llena (se mantiene respaldo en Firebase):', err.message);
  }
}

async function resolveCloudAssets(mergedData) {
  const media = { ...mergedData.media };
  const tasks = MEDIA_KEYS.map(async (key) => {
    if (media[key] === CLOUD_ASSET_MARKER) {
      try {
        const assetRef = doc(db, 'portales_assets', PORTAL_ID + '_' + key);
        const assetSnap = await getDoc(assetRef);
        if (assetSnap.exists() && assetSnap.data().dataUrl) {
          media[key] = assetSnap.data().dataUrl;
        } else {
          media[key] = DEFAULT_CUADRILLA_CONFIG.media[key] || '';
        }
      } catch (err) {
        console.warn('No se pudo cargar imagen ' + key + ':', err);
        media[key] = DEFAULT_CUADRILLA_CONFIG.media[key] || '';
      }
    }
  });

  await Promise.all(tasks);
  return { ...mergedData, media };
}

export function subscribeCuadrillaCloud(onData, onStatus) {
  if (!IS_FIREBASE_READY) {
    onStatus?.({ state: 'local', message: 'Modo local (Firebase no configurado)' });
    return () => {};
  }

  onStatus?.({ state: 'conectando', message: 'Conectando a Firebase...' });
  const portalRef = doc(db, 'portales', PORTAL_ID);

  return onSnapshot(
    portalRef,
    async (snap) => {
      try {
        if (!snap.exists()) {
          await saveCuadrillaDataCloud(DEFAULT_CUADRILLA_CONFIG);
          onData(DEFAULT_CUADRILLA_CONFIG);
          onStatus?.({
            state: 'conectado',
            message: 'Firebase conectado (base inicial creada)',
          });
          return;
        }

        const rawCloud = snap.data();
        const merged = mergeWithDefaults(rawCloud);
        const resolved = await resolveCloudAssets(merged);
        saveCuadrillaDataLocal(resolved);
        onData(resolved);
        onStatus?.({
          state: 'conectado',
          message: 'Sincronizado en tiempo real con Firebase',
        });
      } catch (err) {
        console.error('Error procesando snapshot de Firebase:', err);
        onStatus?.({
          state: 'error',
          message: 'Error al leer datos de Firebase: ' + err.message,
        });
      }
    },
    (err) => {
      console.error('Error en listener de Firestore:', err);
      const isPerm = err.code === 'permission-denied';
      onStatus?.({
        state: 'error',
        message: isPerm
          ? 'Permiso denegado en Firestore. Revisa las Reglas en Firebase Console.'
          : 'Sin conexión a Firestore (' + (err.code || err.message) + ')',
      });
    }
  );
}

export async function saveCuadrillaDataCloud(data) {
  saveCuadrillaDataLocal(data);

  if (!IS_FIREBASE_READY) {
    return { ok: true, mode: 'local' };
  }

  try {
    const cleanMedia = { ...(data.media || {}) };
    const assetWrites = [];

    for (const key of MEDIA_KEYS) {
      const val = cleanMedia[key];
      if (typeof val === 'string' && val.startsWith('data:image/')) {
        if (val.length > 900000) {
          return {
            ok: false,
            error:
              'Una imagen supera el límite seguro de Firestore. Sube una imagen más ligera o usa una URL.',
          };
        }
        const assetRef = doc(db, 'portales_assets', PORTAL_ID + '_' + key);
        assetWrites.push(
          setDoc(assetRef, {
            portalId: PORTAL_ID,
            key,
            dataUrl: val,
            updatedAt: serverTimestamp(),
          })
        );
        cleanMedia[key] = CLOUD_ASSET_MARKER;
      }
    }

    if (assetWrites.length > 0) {
      await Promise.all(assetWrites);
    }

    const portalRef = doc(db, 'portales', PORTAL_ID);
    const payload = {
      ...data,
      media: cleanMedia,
      updatedAt: serverTimestamp(),
    };

    await setDoc(portalRef, payload, { merge: true });
    return { ok: true, mode: 'firebase' };
  } catch (err) {
    console.error('Error guardando en Firebase:', err);
    if (err.code === 'permission-denied') {
      return {
        ok: false,
        error:
          'Firebase rechazó la escritura (permission-denied). Actualiza las Reglas de Firestore en Firebase Console.',
      };
    }
    return {
      ok: false,
      error: 'Error al guardar en Firebase: ' + (err.message || err.code),
    };
  }
}

export async function resetCuadrillaDataCloud() {
  localStorage.removeItem(STORAGE_KEY);
  const res = await saveCuadrillaDataCloud(DEFAULT_CUADRILLA_CONFIG);
  return { data: DEFAULT_CUADRILLA_CONFIG, res };
}
`,

  'src/modules/AdminPanelView.jsx': `
import React, { useState } from 'react';
import {
  Lock,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Palette,
  Image as ImageIcon,
  Users,
  Crown,
  Calendar,
  Upload,
  Sliders,
  Cloud,
  CloudOff,
  RefreshCw,
  Layers,
  Sparkles,
  Monitor,
  Smartphone,
  ArrowUpDown,
} from 'lucide-react';
import { FIREBASE_CONFIG, PORTAL_ID } from '../config/firebaseConfig';

const PRESET_WEB_FONDO = '${DESKTOP_FONDO}';
const PRESET_WEB_FRENTE = '${DESKTOP_FRENTE}';
const PRESET_MOVIL_FONDO = '${MOBILE_FONDO}';
const PRESET_MOVIL_FRENTE = '${MOBILE_FRENTE}';

function compressImageFile(file, maxWidth = 1360, quality = 0.78, keepAlpha = false) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const mime = keepAlpha ? 'image/webp' : 'image/jpeg';
        let result = canvas.toDataURL(mime, quality);
        if (result.length > 850000) {
          result = canvas.toDataURL(mime, 0.58);
        }
        resolve(result);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPanelView({ data, cloudStatus, onSave, onReset }) {
  const [pinInput, setPinInput] = useState('');
  const [auth, setAuth] = useState(false);
  const [tab, setTab] = useState('fondos');
  const [form, setForm] = useState(data);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: 'ok', text: '' });

  const [nuevoDanzante, setNuevoDanzante] = useState({
    nombre: '',
    rol: 'Pampa',
    cuadrilla: 'Fila A (Derecha)',
    estado: 'Confirmado',
  });

  const [nuevoMayordomo, setNuevoMayordomo] = useState({
    dia: '06 de Enero (Primer Día)',
    cargo: 'Devoto / Padrino',
    nombre: '',
    detalle: '',
  });

  const [diaProgramaIdx, setDiaProgramaIdx] = useState(0);
  const [nuevaAct, setNuevaAct] = useState({ hora: '', titulo: '', lugar: '' });

  const notify = (text, type = 'ok') => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: 'ok', text: '' }), 4500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === (data.adminPin || '2027')) {
      setAuth(true);
      setForm(data);
    } else {
      notify('PIN incorrecto. (PIN inicial: 2027)', 'error');
    }
  };

  const handleGuardar = async () => {
    setSaving(true);
    const res = await onSave(form);
    setSaving(false);
    if (res && res.ok === false) {
      notify(res.error || 'Error guardando en Firebase.', 'error');
    } else {
      notify(
        '✔ Guardado en Firebase (' + FIREBASE_CONFIG.projectId + ') y sincronizado al instante.',
        'ok'
      );
    }
  };

  const handleRestaurar = async () => {
    if (!window.confirm('¿Restaurar el portal a la configuración base del Programa 2027?')) return;
    setSaving(true);
    const { data: base, res } = await onReset();
    setSaving(false);
    setForm(base);
    if (res && res.ok === false) {
      notify(res.error, 'error');
    } else {
      notify('Portal restaurado en Firebase a la base oficial 2027.', 'ok');
    }
  };

  const aplicarCuatroCapasOficiales = () => {
    setForm((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        pageBgDesktopUrl: PRESET_WEB_FONDO,
        capaFrenteDesktopUrl: PRESET_WEB_FRENTE,
        pageBgMobileUrl: PRESET_MOVIL_FONDO,
        capaFrenteMobileUrl: PRESET_MOVIL_FRENTE,
        pageBgOpacity: 0.94,
        capaFrenteOpacity: 0.98,
        capaFrenteActiva: true,
        particulasDoradas: true,
      },
    }));
    notify('4 capas oficiales (Web y Celular) cargadas. Presiona "Guardar en Nube".');
  };

  const intercambiarPar = (fondoKey, frenteKey, etiqueta) => {
    setForm((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        [fondoKey]: prev.media[frenteKey],
        [frenteKey]: prev.media[fondoKey],
      },
    }));
    notify('Capas intercambiadas en ' + etiqueta + '. Pulsa "Guardar en Nube" para aplicar.');
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    try {
      const keepAlpha =
        field === 'logoUrl' ||
        field === 'capaFrenteDesktopUrl' ||
        field === 'capaFrenteMobileUrl';
      const maxW = field === 'logoUrl' ? 550 : field.includes('Mobile') ? 960 : 1360;
      const dataUrl = await compressImageFile(
        file,
        maxW,
        keepAlpha ? 0.85 : 0.76,
        keepAlpha
      );
      setForm((prev) => ({
        ...prev,
        media: { ...prev.media, [field]: dataUrl },
      }));
      notify('Imagen optimizada para Firebase. Pulsa "Guardar en Nube" para publicarla.');
    } catch {
      notify('No se pudo procesar la imagen seleccionada.', 'error');
    }
  };

  const agregarDanzante = () => {
    if (!nuevoDanzante.nombre.trim()) return;
    setForm({
      ...form,
      danzantes: [...form.danzantes, { id: Date.now(), ...nuevoDanzante }],
    });
    setNuevoDanzante({
      nombre: '',
      rol: 'Pampa',
      cuadrilla: 'Fila A (Derecha)',
      estado: 'Confirmado',
    });
  };

  const actualizarDanzante = (id, key, val) => {
    setForm({
      ...form,
      danzantes: form.danzantes.map((d) => (d.id === id ? { ...d, [key]: val } : d)),
    });
  };

  const eliminarDanzante = (id) => {
    setForm({
      ...form,
      danzantes: form.danzantes.filter((d) => d.id !== id),
    });
  };

  const agregarMayordomo = () => {
    if (!nuevoMayordomo.nombre.trim()) return;
    setForm({
      ...form,
      mayordomia: [...(form.mayordomia || []), { id: Date.now(), ...nuevoMayordomo }],
    });
    setNuevoMayordomo({ ...nuevoMayordomo, nombre: '', detalle: '' });
  };

  const eliminarMayordomo = (id) => {
    setForm({
      ...form,
      mayordomia: (form.mayordomia || []).filter((m) => m.id !== id),
    });
  };

  const agregarActividadDia = () => {
    if (!nuevaAct.hora.trim() || !nuevaAct.titulo.trim()) return;
    const dias = [...(form.programaDias || [])];
    const target = { ...dias[diaProgramaIdx] };
    target.actividades = [...(target.actividades || []), { ...nuevaAct }];
    dias[diaProgramaIdx] = target;
    setForm({ ...form, programaDias: dias });
    setNuevaAct({ hora: '', titulo: '', lugar: '' });
  };

  const eliminarActividadDia = (actIdx) => {
    const dias = [...(form.programaDias || [])];
    const target = { ...dias[diaProgramaIdx] };
    target.actividades = (target.actividades || []).filter((_, i) => i !== actIdx);
    dias[diaProgramaIdx] = target;
    setForm({ ...form, programaDias: dias });
  };

  const badgeStyle =
    cloudStatus?.state === 'conectado'
      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
      : cloudStatus?.state === 'error'
      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
      : 'bg-amber-500/20 border-amber-400/50 text-amber-200';

  if (!auth) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="glass-morado rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-yellow-400/15 border border-yellow-400/50 text-yellow-300 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-festiva text-2xl font-bold text-yellow-300">Panel de Control</h2>
          <p className="text-xs text-purple-200/80 mt-1 mb-4">
            Administración en la nube • Proyecto: <b>{FIREBASE_CONFIG.projectId}</b>
          </p>

          <div
            className={
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] mb-5 ' +
              badgeStyle
            }
          >
            {cloudStatus?.state === 'error' ? (
              <CloudOff className="w-3.5 h-3.5" />
            ) : (
              <Cloud className="w-3.5 h-3.5" />
            )}
            <span>{cloudStatus?.message || 'Conectando...'}</span>
          </div>

          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Ingresa el PIN (inicial: 2027)"
            className="w-full px-4 py-3 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-center text-white tracking-widest mb-4 focus:outline-none focus:border-yellow-400"
          />
          {statusMsg.text && <p className="text-xs text-rose-300 mb-3">{statusMsg.text}</p>}
          <button type="submit" className="btn-dorado w-full py-3 rounded-xl text-sm uppercase">
            Ingresar al Panel
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <p className="text-xs uppercase tracking-[0.25em] text-teal-300">Modo Administrador</p>
            <span
              className={
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] ' +
                badgeStyle
              }
            >
              {cloudStatus?.state === 'error' ? (
                <CloudOff className="w-3 h-3" />
              ) : (
                <Cloud className="w-3 h-3" />
              )}
              {cloudStatus?.message} ({PORTAL_ID})
            </span>
          </div>
          <h2 className="font-festiva text-3xl font-bold text-yellow-300">
            Panel de Control — {form.nombre}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setForm(data);
              notify('Formulario sincronizado con la última versión en la nube.');
            }}
            className="px-3.5 py-2.5 rounded-xl border border-teal-400/40 text-teal-200 text-xs uppercase flex items-center gap-1.5 hover:bg-teal-500/15"
            title="Recargar datos desde la nube"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sincronizar
          </button>
          <button
            onClick={handleGuardar}
            disabled={saving}
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Guardando...' : 'Guardar en Nube'}
          </button>
          <button
            onClick={handleRestaurar}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl border border-rose-400/50 text-rose-200 text-xs uppercase flex items-center gap-1.5 hover:bg-rose-500/15 disabled:opacity-60"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
        </div>
      </div>

      {statusMsg.text && (
        <div
          className={
            'p-3.5 rounded-xl border text-sm font-medium ' +
            (statusMsg.type === 'error'
              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
              : 'bg-teal-500/20 border-teal-400/50 text-teal-200')
          }
        >
          {statusMsg.text}
        </div>
      )}

      {/* Pestañas internas del Panel */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'fondos', label: 'Capas Web / Celular', icon: Layers },
          { id: 'cuadrilla', label: 'La Cuadrilla (' + form.danzantes.length + ')', icon: Users },
          { id: 'mayordomia', label: 'Mayordomía (' + (form.mayordomia || []).length + ')', icon: Crown },
          { id: 'programa', label: 'Programa 2027', icon: Calendar },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={
                'px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition ' +
                (tab === t.id
                  ? 'btn-dorado'
                  : 'glass-morado text-purple-100 hover:border-yellow-400/60')
              }
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CAPAS SEPARADAS WEB Y CELULAR + IDENTIDAD */}
      {tab === 'fondos' && (
        <div className="space-y-6">
          <div className="glass-morado rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Escenario por Dispositivo (Web y Celular por separado)
                </h3>
                <p className="text-xs text-purple-200/80 mt-0.5">
                  Cada pantalla carga únicamente sus 2 imágenes dedicadas (Capa Inferior atrás y Capa Frente transparente adelante).
                </p>
              </div>
              <button
                type="button"
                onClick={aplicarCuatroCapasOficiales}
                className="px-3.5 py-2 rounded-xl bg-yellow-400/15 border border-yellow-400/45 text-yellow-200 text-xs font-semibold hover:bg-yellow-400/25 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Cargar 4 Capas Oficiales
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* BLOQUE A: VERSIÓN WEB (COMPUTADORA) */}
              <div className="p-5 rounded-2xl bg-purple-950/70 border border-yellow-500/35 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-festiva text-base font-bold text-yellow-300 flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-teal-300" />
                    Versión Web (Computadora)
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      intercambiarPar('pageBgDesktopUrl', 'capaFrenteDesktopUrl', 'Versión Web')
                    }
                    className="px-2.5 py-1 rounded-lg bg-purple-900/80 border border-yellow-500/30 text-[11px] text-yellow-200 hover:bg-purple-800 flex items-center gap-1"
                    title="Intercambiar Capa Inferior y Capa Frente en Web"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    Intercambiar
                  </button>
                </div>

                {/* Vista previa 16:9 */}
                <div className="relative aspect-video rounded-xl overflow-hidden border border-yellow-400/40 bg-[#160424] shadow-lg">
                  {form.media.pageBgDesktopUrl && (
                    <img
                      src={form.media.pageBgDesktopUrl}
                      alt="Fondo Web"
                      referrerPolicy="no-referrer"
                      style={{ opacity: form.media.pageBgOpacity ?? 0.94 }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center p-3">
                    <span className="px-3 py-1 rounded bg-purple-950/75 border border-yellow-400/40 text-[10px] font-bold text-yellow-200">
                      TEXTO WEB (16:9)
                    </span>
                  </div>
                  {form.media.capaFrenteActiva !== false && form.media.capaFrenteDesktopUrl && (
                    <img
                      src={form.media.capaFrenteDesktopUrl}
                      alt="Frente Web"
                      referrerPolicy="no-referrer"
                      style={{ opacity: form.media.capaFrenteOpacity ?? 0.98 }}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    />
                  )}
                </div>

                {[
                  { key: 'pageBgDesktopUrl', label: 'Capa Inferior Web (Fondo atrás)' },
                  { key: 'capaFrenteDesktopUrl', label: 'Capa Frente Web (Transparente adelante)' },
                ].map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-semibold text-purple-100 block">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={form.media[field.key]}
                        alt={field.label}
                        referrerPolicy="no-referrer"
                        className="w-14 h-10 rounded-lg object-cover border border-yellow-400/35 bg-[#1a052c] shrink-0"
                      />
                      <input
                        type="text"
                        value={
                          (form.media[field.key] || '').startsWith('data:image/')
                            ? '[Imagen Web subida en Firebase]'
                            : form.media[field.key] || ''
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            media: { ...form.media, [field.key]: e.target.value },
                          })
                        }
                        placeholder="https://i.imgur.com/..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                      />
                      <label className="p-2 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 cursor-pointer hover:bg-teal-500/30 shrink-0" title="Subir desde PC">
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(field.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              {/* BLOQUE B: VERSIÓN CELULAR (MÓVIL) */}
              <div className="p-5 rounded-2xl bg-purple-950/70 border border-teal-400/35 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-festiva text-base font-bold text-teal-300 flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-yellow-300" />
                    Versión Celular (Móvil)
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      intercambiarPar('pageBgMobileUrl', 'capaFrenteMobileUrl', 'Versión Celular')
                    }
                    className="px-2.5 py-1 rounded-lg bg-purple-900/80 border border-teal-400/35 text-[11px] text-teal-200 hover:bg-purple-800 flex items-center gap-1"
                    title="Intercambiar Capa Inferior y Capa Frente en Celular"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    Intercambiar
                  </button>
                </div>

                {/* Vista previa 9:16 compacta */}
                <div className="flex justify-center">
                  <div className="relative w-36 aspect-[9/16] rounded-2xl overflow-hidden border-2 border-teal-400/50 bg-[#160424] shadow-lg">
                    {form.media.pageBgMobileUrl && (
                      <img
                        src={form.media.pageBgMobileUrl}
                        alt="Fondo Celular"
                        referrerPolicy="no-referrer"
                        style={{ opacity: form.media.pageBgOpacity ?? 0.94 }}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center p-2 text-center">
                      <span className="px-2 py-1 rounded bg-purple-950/75 border border-yellow-400/40 text-[9px] font-bold text-yellow-200">
                        MÓVIL 9:16
                      </span>
                    </div>
                    {form.media.capaFrenteActiva !== false && form.media.capaFrenteMobileUrl && (
                      <img
                        src={form.media.capaFrenteMobileUrl}
                        alt="Frente Celular"
                        referrerPolicy="no-referrer"
                        style={{ opacity: form.media.capaFrenteOpacity ?? 0.98 }}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      />
                    )}
                  </div>
                </div>

                {[
                  { key: 'pageBgMobileUrl', label: 'Capa Inferior Celular (Fondo atrás)' },
                  { key: 'capaFrenteMobileUrl', label: 'Capa Frente Celular (Transparente adelante)' },
                ].map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-semibold text-purple-100 block">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={form.media[field.key]}
                        alt={field.label}
                        referrerPolicy="no-referrer"
                        className="w-10 h-14 rounded-lg object-cover border border-teal-400/35 bg-[#1a052c] shrink-0"
                      />
                      <input
                        type="text"
                        value={
                          (form.media[field.key] || '').startsWith('data:image/')
                            ? '[Imagen Celular subida en Firebase]'
                            : form.media[field.key] || ''
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            media: { ...form.media, [field.key]: e.target.value },
                          })
                        }
                        placeholder="https://i.imgur.com/..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-950 border border-teal-400/35 text-xs text-white"
                      />
                      <label className="p-2 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 cursor-pointer hover:bg-teal-500/30 shrink-0" title="Subir desde PC">
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(field.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Controles globales de intensidad y efectos */}
            <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-yellow-500/20">
              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2.5">
                <label className="flex items-center justify-between text-xs text-purple-100 cursor-pointer">
                  <span className="font-semibold text-yellow-200">Activar Capa Frente</span>
                  <input
                    type="checkbox"
                    checked={form.media.capaFrenteActiva !== false}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        media: { ...form.media, capaFrenteActiva: e.target.checked },
                      })
                    }
                    className="accent-yellow-400 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-purple-100 cursor-pointer">
                  <span className="font-semibold text-yellow-200">Onda dorada y estrellas</span>
                  <input
                    type="checkbox"
                    checked={form.media.particulasDoradas !== false}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        media: { ...form.media, particulasDoradas: e.target.checked },
                      })
                    }
                    className="accent-yellow-400 w-4 h-4"
                  />
                </label>
              </div>

              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-purple-200">
                  <span className="flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-yellow-300" />
                    Opacidad Fondo
                  </span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.media.pageBgOpacity ?? 0.94) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={form.media.pageBgOpacity ?? 0.94}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, pageBgOpacity: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full accent-yellow-400"
                />

                <div className="flex items-center justify-between text-[11px] text-purple-200 pt-1">
                  <span>Opacidad Frente</span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.media.capaFrenteOpacity ?? 0.98) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={form.media.capaFrenteOpacity ?? 0.98}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, capaFrenteOpacity: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full accent-yellow-400"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 flex flex-col justify-center">
                <label className="text-xs font-semibold text-yellow-200 block mb-2">
                  Posición de Capa Frente
                </label>
                <select
                  value={form.media.capaFrenteModo || 'bajo-header'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, capaFrenteModo: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                >
                  <option value="bajo-header">Debajo de la cabecera (recomendado)</option>
                  <option value="pantalla-completa">Pantalla completa (desde el borde superior)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Escudo y fondo de invitaciones */}
            <div className="glass-morado rounded-2xl p-6 space-y-4">
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Escudo e Invitaciones
              </h3>

              {[
                { key: 'logoUrl', label: 'Escudo / Logo de la Cuadrilla' },
                { key: 'invitacionBgUrl', label: 'Fondo Editable para Tarjetas de Invitación' },
              ].map((imgField) => (
                <div
                  key={imgField.key}
                  className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2"
                >
                  <label className="text-xs font-semibold text-yellow-200 block">
                    {imgField.label}
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={form.media[imgField.key]}
                      alt={imgField.label}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.2';
                      }}
                      className="w-14 h-14 rounded-lg object-contain border border-yellow-400/40 bg-purple-900 shrink-0"
                    />
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={
                          (form.media[imgField.key] || '').startsWith('data:image/')
                            ? '[Imagen subida y optimizada en Firebase]'
                            : form.media[imgField.key] || ''
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            media: { ...form.media, [imgField.key]: e.target.value },
                          })
                        }
                        placeholder="Pega una URL o sube desde tu PC"
                        className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold cursor-pointer hover:bg-teal-500/30">
                        <Upload className="w-3.5 h-3.5" />
                        Subir foto desde PC
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(imgField.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <h4 className="font-festiva text-sm font-bold text-yellow-300 flex items-center gap-2 mb-3">
                  <Palette className="w-4 h-4" />
                  Paleta de Colores (Editable por Cuadrilla)
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'primary', label: 'Principal' },
                    { key: 'primaryDark', label: 'Fondo Oscuro' },
                    { key: 'gold', label: 'Dorado' },
                    { key: 'accent', label: 'Acento' },
                  ].map((c) => (
                    <div
                      key={c.key}
                      className="p-2.5 rounded-xl bg-purple-950/75 border border-purple-500/25"
                    >
                      <label className="text-[11px] text-purple-200 block mb-1">{c.label}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={form.theme[c.key]}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              theme: { ...form.theme, [c.key]: e.target.value },
                            })
                          }
                          className="h-7 w-10 rounded cursor-pointer bg-transparent"
                        />
                        <span className="text-xs font-mono text-yellow-200">
                          {form.theme[c.key]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Datos institucionales */}
            <div className="glass-morado rounded-2xl p-6 space-y-3.5">
              <h3 className="font-festiva text-lg font-bold text-yellow-300">
                Datos Institucionales
              </h3>
              <div>
                <label className="text-xs text-purple-200 block mb-1">Nombre de la Cuadrilla</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">Local Institucional</label>
                <input
                  type="text"
                  value={form.localInstitucional || ''}
                  onChange={(e) => setForm({ ...form, localInstitucional: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-purple-200 block mb-1">Año</label>
                  <input
                    type="text"
                    value={form.anioFestividad}
                    onChange={(e) => setForm({ ...form, anioFestividad: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">PIN Admin</label>
                  <input
                    type="text"
                    value={form.adminPin || '2027'}
                    onChange={(e) => setForm({ ...form, adminPin: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Enlace del Programa en PDF (opcional)
                </label>
                <input
                  type="text"
                  value={form.media.programaPdfUrl || ''}
                  placeholder="https://..."
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, programaPdfUrl: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GESTIÓN DE DANZANTES */}
      {tab === 'cuadrilla' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Integrantes de La Cuadrilla ({form.danzantes.length})
          </h3>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Nombre completo del danzante"
              value={nuevoDanzante.nombre}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, nombre: e.target.value })}
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <select
              value={nuevoDanzante.rol}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, rol: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            >
              {['Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Fila / Grupo"
              value={nuevoDanzante.cuadrilla}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, cuadrilla: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarDanzante}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Agregar
            </button>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {form.danzantes.map((d) => (
              <div
                key={d.id}
                className="grid sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <input
                  type="text"
                  value={d.nombre}
                  onChange={(e) => actualizarDanzante(d.id, 'nombre', e.target.value)}
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-sm text-white"
                />
                <select
                  value={d.rol}
                  onChange={(e) => actualizarDanzante(d.id, 'rol', e.target.value)}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-teal-200"
                >
                  {['Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={d.cuadrilla}
                  onChange={(e) => actualizarDanzante(d.id, 'cuadrilla', e.target.value)}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-purple-900/60 border border-yellow-500/20 text-xs text-purple-100"
                />
                <button
                  onClick={() => eliminarDanzante(d.id)}
                  className="sm:col-span-1 p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg justify-self-end"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GESTIÓN DE MAYORDOMÍA */}
      {tab === 'mayordomia' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Mayordomía 2027 ({(form.mayordomia || []).length})
          </h3>

          <div className="grid sm:grid-cols-12 gap-3">
            <select
              value={nuevoMayordomo.dia}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, dia: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs"
            >
              {[
                '05 de Enero (Víspera)',
                '06 de Enero (Primer Día)',
                '07 de Enero (Segundo Día)',
                '08 de Enero (Tercer Día)',
                '09 de Enero (Cuarto Día)',
              ].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Cargo (Misa, Desayuno, Banda...)"
              value={nuevoMayordomo.cargo}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, cargo: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Familia o Devoto"
              value={nuevoMayordomo.nombre}
              onChange={(e) => setNuevoMayordomo({ ...nuevoMayordomo, nombre: e.target.value })}
              className="sm:col-span-4 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarMayordomo}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Sumar
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-3 max-h-[450px] overflow-y-auto pr-1">
            {(form.mayordomia || []).map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <div>
                  <span className="text-[10px] uppercase text-yellow-300 font-bold">
                    {m.dia} • {m.cargo}
                  </span>
                  <p className="text-sm font-semibold text-white mt-0.5">{m.nombre}</p>
                  {m.detalle && <p className="text-xs text-purple-200/70 mt-0.5">{m.detalle}</p>}
                </div>
                <button
                  onClick={() => eliminarMayordomo(m.id)}
                  className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GESTIÓN DE PROGRAMA POR DÍA */}
      {tab === 'programa' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Editar Horarios del Programa 2027
            </h3>

            <div className="flex flex-wrap gap-2">
              {(form.programaDias || []).map((d, idx) => (
                <button
                  key={d.id || idx}
                  onClick={() => setDiaProgramaIdx(idx)}
                  className={
                    'px-3 py-1.5 rounded-lg text-xs font-bold ' +
                    (diaProgramaIdx === idx
                      ? 'btn-dorado'
                      : 'bg-purple-950/80 border border-yellow-500/25 text-purple-200')
                  }
                >
                  {d.dia} ({d.fecha.slice(0, 6)})
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Hora (ej. 05:00 PM)"
              value={nuevaAct.hora}
              onChange={(e) => setNuevaAct({ ...nuevaAct, hora: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Actividad o visita"
              value={nuevaAct.titulo}
              onChange={(e) => setNuevaAct({ ...nuevaAct, titulo: e.target.value })}
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <input
              type="text"
              placeholder="Dirección / Lugar"
              value={nuevaAct.lugar}
              onChange={(e) => setNuevaAct({ ...nuevaAct, lugar: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <button
              onClick={agregarActividadDia}
              className="sm:col-span-2 btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Añadir
            </button>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {(form.programaDias?.[diaProgramaIdx]?.actividades || []).map((a, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-purple-950/75 border border-purple-500/25"
              >
                <div>
                  <span className="text-xs font-bold text-yellow-300">{a.hora}</span>
                  <p className="text-sm font-semibold text-white">{a.titulo}</p>
                  <p className="text-xs text-purple-200/75">{a.lugar}</p>
                </div>
                <button
                  onClick={() => eliminarActividadDia(idx)}
                  className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 6 aplicado: Capas separadas Web y Celular + Estrellas definidas + Panel ordenado.');
console.log('👉 Recarga http://localhost:5173, entra al Panel de Control y pulsa "Guardar en Nube".');
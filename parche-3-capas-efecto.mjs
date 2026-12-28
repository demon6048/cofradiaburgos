import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-3-capas-' + new Date().toISOString().replace(/[:.]/g, '-')
);

const DEFAULT_CAPA_INFERIOR = 'https://i.imgur.com/1fUPaz9.png';
const DEFAULT_CAPA_FRENTE = 'https://i.imgur.com/rbXBtW9.png';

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

// 1. Actualizar solo el bloque media en cuadrillaConfig.js (conservando intacto todo el Programa 2027)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');
  const newMediaBlock = `media: {
    logoUrl: '/images/logo-cuadrilla.png',
    heroBgUrl: '${DEFAULT_CAPA_INFERIOR}',
    pageBgUrl: '${DEFAULT_CAPA_INFERIOR}',
    pageBgOpacity: 0.92,
    capaFrenteUrl: '${DEFAULT_CAPA_FRENTE}',
    capaFrenteOpacity: 0.98,
    capaFrenteActiva: true,
    capaFrenteModo: 'bajo-header', // 'bajo-header' | 'pantalla-completa'
    particulasDoradas: true,
    invitacionBgUrl: '${DEFAULT_CAPA_INFERIOR}',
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

body {
  font-family: 'Montserrat', system-ui, sans-serif;
  background-color: var(--color-primary-dark);
  color: #f8f5ff;
  overflow-x: hidden;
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
  animation: shimmerSweep 4.5s ease-in-out infinite;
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

/* Partículas doradas flotando entre el cielo y el contenido */
@keyframes dustRise {
  0% {
    transform: translateY(0) scale(0.8);
    opacity: 0;
  }
  20% {
    opacity: 0.75;
  }
  80% {
    opacity: 0.45;
  }
  100% {
    transform: translateY(-140px) scale(1.25);
    opacity: 0;
  }
}

.chispa-dorada {
  position: absolute;
  border-radius: 9999px;
  background: radial-gradient(circle, #fff3c4 0%, #e5b94c 55%, transparent 100%);
  box-shadow: 0 0 10px rgba(229, 185, 76, 0.85);
  animation: dustRise var(--dur, 9s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}
`,

  'src/ui/CapasEscenario.jsx': `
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
`,

  'src/services/storageService.js': `
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v3';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
const MEDIA_KEYS = ['logoUrl', 'heroBgUrl', 'pageBgUrl', 'capaFrenteUrl', 'invitacionBgUrl'];

function mergeWithDefaults(partial = {}) {
  const incomingMedia = partial.media || {};
  const mergedMedia = { ...DEFAULT_CUADRILLA_CONFIG.media, ...incomingMedia };

  // Si es una base antigua sin capaFrenteUrl, activar automáticamente las 2 capas Imgur
  if (!incomingMedia.capaFrenteUrl) {
    mergedMedia.capaFrenteUrl = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteUrl;
    mergedMedia.capaFrenteActiva = true;
    mergedMedia.capaFrenteOpacity = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteOpacity;
    if (!incomingMedia.pageBgUrl || incomingMedia.pageBgUrl === '/images/hero-cuadrilla.png') {
      mergedMedia.pageBgUrl = DEFAULT_CUADRILLA_CONFIG.media.pageBgUrl;
      mergedMedia.pageBgOpacity = DEFAULT_CUADRILLA_CONFIG.media.pageBgOpacity;
    }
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

  'src/modules/InicioView.jsx': `
import React, { useEffect, useState } from 'react';
import { Calendar, Users, Sparkles, Ticket, ArrowRight } from 'lucide-react';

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

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getCountdown(data.fechaInicioBaile));
    }, 1000);
    return () => clearInterval(id);
  }, [data.fechaInicioBaile]);

  return (
    <div className="pb-12">
      {/* Hero limpio y transparente para lucir la Capa Inferior (nubes) atrás y la Capa Frente (flores) delante */}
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

            {/* Cuenta regresiva */}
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

          {/* Tarjeta Escudo */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="glass-morado p-6 sm:p-8 rounded-3xl max-w-sm w-full text-center relative shadow-[0_0_50px_rgba(229,185,76,0.22)]">
              <img
                src={data.media.logoUrl}
                alt={data.nombre}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="w-52 h-52 sm:w-64 sm:h-64 mx-auto object-contain animate-float-slow drop-shadow-[0_10px_25px_rgba(0,0,0,0.65)]"
              />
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

      {/* Accesos rápidos */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 mt-6 grid md:grid-cols-3 gap-6">
        {[
          {
            title: 'Programa Oficial ' + data.anioFestividad,
            desc: 'Del 05 al 09 de enero: misas, adoraciones al Rey Burguitos, visitas, locreadas y gran despedida.',
            icon: Calendar,
            tab: 'programa',
          },
          {
            title: 'Nuestra Cuadrilla',
            desc: 'Conoce a los Caporales, Guiadores, Corochanos, Turcos, Damas, Abanderados y Danzantes de Pampa.',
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
    </div>
  );
}
`,

  'src/App.jsx': `
import React, { useEffect, useState } from 'react';
import {
  loadCuadrillaData,
  subscribeCuadrillaCloud,
  saveCuadrillaDataCloud,
  resetCuadrillaDataCloud,
} from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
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
      {/* CAPA 1 (ATRÁS): Fondo de nubes + partículas doradas */}
      <CapaInferior media={data.media} />

      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      {/* CABECERA (z-40) */}
      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* CAPA 2 (MEDIO): Contenido que se desliza entre las nubes y las flores */}
      <main className="flex-1 relative z-10">{renderView()}</main>
      <div className="relative z-10">
        <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
      </div>

      {/* CAPA 3 (FRENTE): Flores y filigranas en PNG transparente (no bloquea clics) */}
      <CapaFrente media={data.media} />
    </div>
  );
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
} from 'lucide-react';
import { FIREBASE_CONFIG, PORTAL_ID } from '../config/firebaseConfig';

const IMGUR_CAPA_INFERIOR = '${DEFAULT_CAPA_INFERIOR}';
const IMGUR_CAPA_FRENTE = '${DEFAULT_CAPA_FRENTE}';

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

        // WebP conserva transparencia intacta con peso muy reducido para Firestore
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

  const aplicarCapasOficiales = () => {
    setForm((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        pageBgUrl: IMGUR_CAPA_INFERIOR,
        heroBgUrl: IMGUR_CAPA_INFERIOR,
        pageBgOpacity: 0.92,
        capaFrenteUrl: IMGUR_CAPA_FRENTE,
        capaFrenteOpacity: 0.98,
        capaFrenteActiva: true,
        capaFrenteModo: prev.media.capaFrenteModo || 'bajo-header',
        particulasDoradas: true,
      },
    }));
    notify('Capas oficiales cargadas. Presiona "Guardar en Nube" para aplicarlas.');
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    try {
      const keepAlpha = field === 'logoUrl' || field === 'capaFrenteUrl';
      const maxW = field === 'logoUrl' ? 550 : 1360;
      const dataUrl = await compressImageFile(
        file,
        maxW,
        keepAlpha ? 0.85 : 0.75,
        keepAlpha
      );
      setForm((prev) => ({
        ...prev,
        media: { ...prev.media, [field]: dataUrl },
      }));
      notify('Imagen optimizada (con transparencia conservada si aplica). Pulsa "Guardar en Nube".');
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
          { id: 'fondos', label: 'Capas, Fondos e Identidad', icon: Layers },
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

      {/* TAB 1: SISTEMA DE CAPAS VISUALES + IDENTIDAD */}
      {tab === 'fondos' && (
        <div className="space-y-6">
          {/* Bloque principal: Capa Inferior + Capa Frente con vista previa en vivo */}
          <div className="glass-morado rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Escenario en Capas (Capa Inferior + Texto + Capa Frente)
                </h3>
                <p className="text-xs text-purple-200/80 mt-0.5">
                  El texto pasa por encima de la <b>Capa Inferior</b> y por detrás de la <b>Capa Frente (transparente)</b>.
                </p>
              </div>
              <button
                type="button"
                onClick={aplicarCapasOficiales}
                className="px-3.5 py-2 rounded-xl bg-yellow-400/15 border border-yellow-400/45 text-yellow-200 text-xs font-semibold hover:bg-yellow-400/25 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Cargar Capas Imgur Oficiales
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-start">
              {/* Vista previa combinada en vivo */}
              <div className="lg:col-span-5 space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden border border-yellow-400/40 bg-[#160424] shadow-xl">
                  {form.media.pageBgUrl && (
                    <img
                      src={form.media.pageBgUrl}
                      alt="Capa Inferior"
                      referrerPolicy="no-referrer"
                      style={{ opacity: form.media.pageBgOpacity ?? 0.92 }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                    <div className="px-4 py-2 rounded-lg bg-purple-950/75 border border-yellow-400/40 backdrop-blur-sm text-center">
                      <p className="font-festiva text-xs font-bold text-yellow-300">
                        TEXTO DEL PORTAL (CAPA MEDIA)
                      </p>
                      <p className="text-[10px] text-purple-200/85">
                        Se desliza entre el fondo y las flores
                      </p>
                    </div>
                  </div>
                  {form.media.capaFrenteActiva !== false && form.media.capaFrenteUrl && (
                    <img
                      src={form.media.capaFrenteUrl}
                      alt="Capa Frente"
                      referrerPolicy="no-referrer"
                      style={{ opacity: form.media.capaFrenteOpacity ?? 0.98 }}
                      className="absolute inset-0 w-full h-full object-fill pointer-events-none"
                    />
                  )}
                </div>

                {/* Controles rápidos del escenario */}
                <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-3">
                  <label className="flex items-center justify-between text-xs text-purple-100 cursor-pointer">
                    <span className="font-semibold text-yellow-200">Activar Capa Frente (Flores)</span>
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
                    <span className="font-semibold text-yellow-200">Partículas doradas flotando</span>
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

                  <div>
                    <label className="text-[11px] text-purple-200 block mb-1">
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
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    >
                      <option value="bajo-header">Debajo de la cabecera (recomendado)</option>
                      <option value="pantalla-completa">Pantalla completa (encima de esquinas superiores)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Inputs de Capa Inferior y Capa Frente */}
              <div className="lg:col-span-7 space-y-4">
                {[
                  {
                    key: 'pageBgUrl',
                    opacityKey: 'pageBgOpacity',
                    defaultOpacity: 0.92,
                    label: '1. Capa Inferior (Fondo completo — atrás del texto)',
                    hint: 'Cielo amatista, nubes o fondo general del portal.',
                  },
                  {
                    key: 'capaFrenteUrl',
                    opacityKey: 'capaFrenteOpacity',
                    defaultOpacity: 0.98,
                    label: '2. Capa Frente (Diseño en PNG transparente — delante del texto)',
                    hint: 'Rosas, azucenas y filigranas doradas con centro transparente.',
                  },
                ].map((layer) => (
                  <div
                    key={layer.key}
                    className="p-4 rounded-xl bg-purple-950/75 border border-yellow-500/30 space-y-3"
                  >
                    <div>
                      <label className="text-xs font-bold text-yellow-300 block">
                        {layer.label}
                      </label>
                      <p className="text-[11px] text-purple-200/75">{layer.hint}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <img
                        src={form.media[layer.key]}
                        alt={layer.label}
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-lg object-cover border border-yellow-400/40 bg-[#1a052c] shrink-0"
                      />
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={
                            (form.media[layer.key] || '').startsWith('data:image/')
                              ? '[Imagen subida y guardada en Firebase]'
                              : form.media[layer.key] || ''
                          }
                          onChange={(e) =>
                            setForm({
                              ...form,
                              media: { ...form.media, [layer.key]: e.target.value },
                            })
                          }
                          placeholder="https://i.imgur.com/..."
                          className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold cursor-pointer hover:bg-teal-500/30">
                          <Upload className="w-3.5 h-3.5" />
                          Subir desde PC
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(layer.key, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-purple-200 mb-1">
                        <span className="flex items-center gap-1">
                          <Sliders className="w-3 h-3 text-yellow-300" />
                          Intensidad / Opacidad
                        </span>
                        <span className="font-mono text-teal-300">
                          {Math.round((form.media[layer.opacityKey] ?? layer.defaultOpacity) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.02"
                        value={form.media[layer.opacityKey] ?? layer.defaultOpacity}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            media: {
                              ...form.media,
                              [layer.opacityKey]: parseFloat(e.target.value),
                            },
                          })
                        }
                        className="w-full accent-yellow-400"
                      />
                    </div>
                  </div>
                ))}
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

console.log('\n✅ Parche 3 aplicado: Escenario en 3 Capas (Fondo + Texto + Frente Transparente) listo.');
console.log('👉 Revisa en http://localhost:5173 y luego entra al Panel de Control -> "Guardar en Nube".');
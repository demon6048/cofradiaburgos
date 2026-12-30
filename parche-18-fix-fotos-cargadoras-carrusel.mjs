import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-18-fotos-cargadoras-carrusel-' + new Date().toISOString().replace(/[:.]/g, '-')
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

// 1. Agregar arreglo "galeria" en src/config/cuadrillaConfig.js (sin tocar Programa 2027, Mayordomía ni Cuadrilla)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let cfg = fs.readFileSync(configPath, 'utf8');
  if (!cfg.includes('galeria:')) {
    cfg = cfg.replace(/catalogo:\s*\[/, 'galeria: [],\n\n  catalogo: [');
    fs.writeFileSync(configPath, cfg, 'utf8');
    console.log('✔ Agregado campo galeria en: src/config/cuadrillaConfig.js');
  }
}

const files = {
  'src/services/storageService.js': `
import {
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v7';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
const DEFAULT_SECURE_PIN = '@burgos2027@';
const MEDIA_KEYS = [
  'logoUrl',
  'heroBgUrl',
  'pageBgDesktopUrl',
  'capaFrenteDesktopUrl',
  'pageBgMobileUrl',
  'capaFrenteMobileUrl',
  'invitacionBgUrl',
  'invitacionBg1Url',
  'invitacionBg2Url',
  'invitacionBg3Url',
];

function mergeWithDefaults(partial = {}) {
  const incomingMedia = partial.media || {};
  const mergedMedia = { ...DEFAULT_CUADRILLA_CONFIG.media, ...incomingMedia };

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

  if (!incomingMedia.invitacionBg1Url) {
    mergedMedia.invitacionBg1Url =
      incomingMedia.invitacionBgUrl || DEFAULT_CUADRILLA_CONFIG.media.invitacionBg1Url;
  }
  if (!incomingMedia.invitacionBg2Url) {
    mergedMedia.invitacionBg2Url = DEFAULT_CUADRILLA_CONFIG.media.invitacionBg2Url;
  }
  if (!incomingMedia.invitacionBg3Url) {
    mergedMedia.invitacionBg3Url = DEFAULT_CUADRILLA_CONFIG.media.invitacionBg3Url;
  }

  const mergedCreador = {
    ...(DEFAULT_CUADRILLA_CONFIG.creador || {}),
    ...(partial.creador || {}),
  };

  if (!mergedCreador.whatsapp || mergedCreador.whatsapp === '51900000000') {
    mergedCreador.whatsapp = '51989631010';
    mergedCreador.telefonoVisible = '+51 989 631 010';
  }

  const rawPin = partial.adminPin;
  const securePin = !rawPin || rawPin === '2027' ? DEFAULT_SECURE_PIN : rawPin;

  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
    galeria: Array.isArray(partial.galeria)
      ? partial.galeria
      : DEFAULT_CUADRILLA_CONFIG.galeria || [],
    adminPin: securePin,
    dataRevision: Number(partial.dataRevision) || 0,
    creador: mergedCreador,
    media: mergedMedia,
    theme: { ...DEFAULT_CUADRILLA_CONFIG.theme, ...(partial.theme || {}) },
  };
}

export function loadCuadrillaData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return mergeWithDefaults({});
    return mergeWithDefaults(JSON.parse(raw));
  } catch (err) {
    console.warn('No se pudo leer caché local, usando base:', err);
    return mergeWithDefaults({});
  }
}

export function saveCuadrillaDataLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Caché local llena (los datos oficiales están en Firebase):', err.message);
  }
}

async function resolveCloudAssets(mergedData, preferServer = false) {
  const media = { ...mergedData.media };
  const tasks = MEDIA_KEYS.map(async (key) => {
    if (media[key] === CLOUD_ASSET_MARKER) {
      try {
        const assetRef = doc(db, 'portales_assets', PORTAL_ID + '_' + key);
        const assetSnap = preferServer
          ? await getDocFromServer(assetRef).catch(() => getDoc(assetRef))
          : await getDoc(assetRef);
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

export async function fetchCuadrillaFromServer() {
  if (!IS_FIREBASE_READY) {
    return { ok: false, error: 'Firebase no está configurado en este proyecto.' };
  }

  try {
    const portalRef = doc(db, 'portales', PORTAL_ID);
    const snap = await getDocFromServer(portalRef);

    if (!snap.exists()) {
      const initial = mergeWithDefaults({ dataRevision: 1 });
      return { ok: true, existsOnServer: false, revision: 0, data: initial };
    }

    const merged = mergeWithDefaults(snap.data());
    const resolved = await resolveCloudAssets(merged, true);
    saveCuadrillaDataLocal(resolved);

    return {
      ok: true,
      existsOnServer: true,
      revision: Number(resolved.dataRevision) || 0,
      data: resolved,
    };
  } catch (err) {
    console.error('Error leyendo servidor Firebase:', err);
    if (err.code === 'permission-denied') {
      return {
        ok: false,
        error: 'Permiso denegado en Firestore. Revisa en Firebase Console que las Reglas no hayan vencido.',
      };
    }
    return {
      ok: false,
      error:
        'No se pudo conectar al servidor de Firebase (' +
        (err.code || err.message) +
        '). Verifica tu conexión a internet.',
    };
  }
}

export function subscribeCuadrillaCloud(onData, onStatus) {
  if (!IS_FIREBASE_READY) {
    onStatus?.({ state: 'local', message: 'Modo local (Firebase no configurado)' });
    return () => {};
  }

  onStatus?.({ state: 'conectando', message: 'Conectando al servidor Firebase...' });
  const portalRef = doc(db, 'portales', PORTAL_ID);
  let seedingInProgress = false;

  return onSnapshot(
    portalRef,
    { includeMetadataChanges: true },
    async (snap) => {
      try {
        const isFromCache = Boolean(snap.metadata?.fromCache);

        if (!snap.exists()) {
          if (isFromCache) {
            onStatus?.({
              state: 'conectando',
              message: 'Esperando respuesta real del servidor Firebase...',
            });
            return;
          }

          if (!seedingInProgress) {
            seedingInProgress = true;
            try {
              const serverCheck = await getDocFromServer(portalRef);
              if (!serverCheck.exists()) {
                const seed = mergeWithDefaults({ dataRevision: 1 });
                await saveCuadrillaDataCloud(seed, {
                  expectedRevision: 0,
                  forceOverwrite: true,
                });
                onData(seed);
                onStatus?.({
                  state: 'conectado',
                  message: 'Servidor Firebase conectado (base inicial creada)',
                });
              }
            } finally {
              seedingInProgress = false;
            }
          }
          return;
        }

        const merged = mergeWithDefaults(snap.data());
        const resolved = await resolveCloudAssets(merged, !isFromCache);
        saveCuadrillaDataLocal(resolved);
        onData(resolved);

        if (isFromCache) {
          onStatus?.({
            state: 'conectando',
            message: 'Mostrando copia local, verificando servidor Firebase...',
          });
        } else {
          onStatus?.({
            state: 'conectado',
            message: 'Sincronizado con Firebase (Rev. #' + (resolved.dataRevision || 1) + ')',
          });
        }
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

export async function saveCuadrillaDataCloud(data, options = {}) {
  const { expectedRevision = null, forceOverwrite = false } = options;

  if (!IS_FIREBASE_READY) {
    return { ok: false, error: 'Firebase no está configurado. No se guardó en la nube.' };
  }

  try {
    const portalRef = doc(db, 'portales', PORTAL_ID);

    const currentServerSnap = await getDocFromServer(portalRef);
    const serverRevision = currentServerSnap.exists()
      ? Number(currentServerSnap.data().dataRevision) || 0
      : 0;

    if (
      !forceOverwrite &&
      typeof expectedRevision === 'number' &&
      serverRevision > expectedRevision
    ) {
      return {
        ok: false,
        conflict: true,
        serverRevision,
        error:
          'CANDADO ACTIVADO: Otra persona guardó cambios más recientes en la nube (Rev. #' +
          serverRevision +
          ' vs tu copia Rev. #' +
          expectedRevision +
          '). Pulsa "Sincronizar Nube" para cargar lo último y no borrar su trabajo.',
      };
    }

    const cleanMedia = { ...(data.media || {}) };
    const assetWrites = [];

    for (const key of MEDIA_KEYS) {
      const val = cleanMedia[key];
      if (typeof val === 'string' && val.startsWith('data:image/')) {
        if (val.length > 900000) {
          return {
            ok: false,
            error:
              'Una imagen supera el límite seguro de Firestore. Sube una imagen más ligera o usa un enlace Imgur.',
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

    const nextRevision = serverRevision + 1;
    const savedAtIso = new Date().toISOString();
    const safePin =
      !data.adminPin || data.adminPin === '2027' ? DEFAULT_SECURE_PIN : data.adminPin;

    const payload = {
      ...data,
      galeria: Array.isArray(data.galeria) ? data.galeria : [],
      adminPin: safePin,
      media: cleanMedia,
      dataRevision: nextRevision,
      lastSavedIso: savedAtIso,
      updatedAt: serverTimestamp(),
    };

    await setDoc(portalRef, payload, { merge: true });

    const verifySnap = await getDocFromServer(portalRef);
    const verifiedRev = verifySnap.exists()
      ? Number(verifySnap.data().dataRevision) || 0
      : -1;

    if (!verifySnap.exists() || verifiedRev !== nextRevision) {
      return {
        ok: false,
        error:
          'Firebase no confirmó la escritura en el servidor. Revisa tu conexión e intenta guardar nuevamente.',
      };
    }

    const updatedLocal = {
      ...data,
      adminPin: safePin,
      dataRevision: nextRevision,
      lastSavedIso: savedAtIso,
    };
    saveCuadrillaDataLocal(updatedLocal);

    return {
      ok: true,
      mode: 'firebase',
      verified: true,
      revision: nextRevision,
      savedAt: new Date().toLocaleTimeString('es-PE', { hour12: false }),
      danzantesCount: (data.danzantes || []).length,
      mayordomiaCount: (data.mayordomia || []).length,
      galeriaCount: (data.galeria || []).length,
    };
  } catch (err) {
    console.error('Error guardando en Firebase:', err);
    if (err.code === 'permission-denied') {
      return {
        ok: false,
        error:
          'Firebase rechazó la escritura (permission-denied). Revisa las Reglas de Firestore en Firebase Console.',
      };
    }
    return {
      ok: false,
      error:
        'No se pudo guardar en el servidor de Firebase (' +
        (err.code || err.message) +
        '). Verifica tu internet.',
    };
  }
}
`,

  'src/ui/Navbar.jsx': `
import React, { useEffect, useState } from 'react';
import { Menu, X, ShieldCheck, Sparkles } from 'lucide-react';

export default function Navbar({ data, activeTab, onChangeTab }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.media?.logoUrl]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = data.navItems.map((item) =>
    item.id === 'programa'
      ? { ...item, label: 'PROGRAMA ' + data.anioFestividad }
      : item
  );

  const handleSelect = (id) => {
    onChangeTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40">
      <div
        className={
          'overflow-hidden transition-all duration-300 bg-[#11021d] border-b border-yellow-500/20 ' +
          (scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100')
        }
      >
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-center sm:justify-between text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-purple-200/85">
          <span className="flex items-center gap-1.5 text-yellow-300/95 font-semibold">
            <Sparkles className="w-3 h-3 text-teal-300" />
            {data.nombreNino || 'Niño Jesús'} • 05 al 09 de Enero {data.anioFestividad}
          </span>
          <span className="hidden sm:inline text-purple-300/80">
            {data.localInstitucional || data.ciudad}
          </span>
        </div>
      </div>

      <div className="filigrana-dorada w-full" />

      <div
        className={
          'w-full transition-all duration-300 backdrop-blur-xl ' +
          (scrolled
            ? 'shadow-[0_14px_38px_rgba(0,0,0,0.65)]'
            : 'shadow-[0_8px_28px_rgba(0,0,0,0.45)]')
        }
        style={{
          background: scrolled
            ? 'linear-gradient(180deg, rgba(18, 3, 32, 0.96) 0%, rgba(40, 6, 68, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(24, 4, 40, 0.92) 0%, rgba(52, 9, 88, 0.88) 100%)',
        }}
      >
        <div
          className={
            'max-w-7xl mx-auto px-4 flex items-center justify-between gap-3 transition-all duration-300 ' +
            (scrolled ? 'h-16' : 'h-16 md:h-20')
          }
        >
          <button
            onClick={() => handleSelect('inicio')}
            className="flex items-center gap-2.5 text-left shrink-0 group"
          >
            {data.media?.logoUrl && !logoFailed && (
              <img
                key={data.media.logoUrl}
                src={data.media.logoUrl}
                alt="Escudo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className={
                  'object-contain escudo-aura transition-all duration-300 ' +
                  (scrolled ? 'h-10 w-10' : 'h-12 w-12 md:h-14 md:w-14')
                }
              />
            )}
            <div className="lg:hidden leading-tight">
              <div className="font-festiva text-xs font-bold text-yellow-300 line-clamp-1">
                {data.nombre}
              </div>
              <div className="text-[10px] text-purple-200/80">{data.ciudad}</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 flex-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'nav-item-royal px-2 py-2.5 font-festiva text-xs xl:text-[13px] font-bold tracking-[0.14em] uppercase ' +
                    (isActive
                      ? 'nav-activo-glow nav-spotlight rounded-lg scale-105'
                      : 'text-slate-100/90 hover:text-yellow-200')
                  }
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-1 right-1 -bottom-0.5 flex flex-col items-center pointer-events-none">
                      <span className="w-full h-[2px] nav-diamante" />
                      <span className="w-2 h-2 rotate-45 bg-yellow-300 -mt-[5px] shadow-[0_0_12px_#facc15] border border-amber-100" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleSelect('admin')}
              title="Panel de Control"
              className={
                'px-2.5 py-2 rounded-lg border transition-all flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ' +
                (activeTab === 'admin'
                  ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300 shadow-[0_0_15px_rgba(229,185,76,0.35)]'
                  : 'border-yellow-500/30 bg-purple-950/60 text-purple-100 hover:border-yellow-400/70 hover:text-yellow-300')
              }
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">Panel</span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-yellow-500/40 text-yellow-300 bg-purple-950/60"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="borde-arcoiris-dorado w-full" />

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/75 backdrop-blur-sm">
          <div className="w-72 max-w-[82vw] h-full bg-[#1a052c]/95 border-r border-yellow-500/35 p-5 flex flex-col gap-2 overflow-y-auto">
            <p className="text-[11px] uppercase tracking-widest text-teal-300 mb-2">
              Navegación Principal
            </p>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'text-left px-4 py-3 rounded-lg font-festiva text-sm font-bold tracking-wider transition-all ' +
                    (isActive
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/50 shadow-[0_0_14px_rgba(229,185,76,0.2)]'
                      : 'text-purple-100 hover:bg-purple-900/50')
                  }
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => handleSelect('admin')}
              className="mt-4 px-4 py-3 rounded-lg border border-teal-400/40 text-teal-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Panel de Control
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
`,

  'src/ui/Footer.jsx': `
import React, { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, MessageCircle, Phone, Code2 } from 'lucide-react';

function formatPhoneDisplay(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 11 && digits.startsWith('51')) {
    return '+51 ' + digits.slice(2, 5) + ' ' + digits.slice(5, 8) + ' ' + digits.slice(8);
  }
  if (digits.length === 9) {
    return '+51 ' + digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
  }
  return raw || '+51 989 631 010';
}

function buildCreatorWaPhone(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) return '51' + digits;
  return digits || '51989631010';
}

export default function Footer({ data, onOpenAdmin }) {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.media?.logoUrl]);

  const creadorNombre = data.creador?.nombre || 'J. Vizcarra';
  const rawFromData = data.creador?.whatsapp;
  const creadorRaw =
    !rawFromData || rawFromData === '51900000000' ? '51989631010' : rawFromData;
  const creadorWaPhone = buildCreatorWaPhone(creadorRaw);
  const creadorDisplay = formatPhoneDisplay(creadorRaw);
  const creadorCta =
    data.creador?.cta || '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

  const mensajeCotizacion = encodeURIComponent(
    'Hola ' +
      creadorNombre +
      ', vi la página web de ' +
      (data.nombre || 'la cuadrilla') +
      ' y me gustaría cotizar una web para mi cuadrilla de Negritos de Huánuco.'
  );

  const creadorWaHref =
    'https://api.whatsapp.com/send?phone=' + creadorWaPhone + '&text=' + mensajeCotizacion;

  return (
    <footer className="mt-16 border-t border-yellow-500/25 bg-[#11031c]/95 backdrop-blur-md pb-20 md:pb-12">
      <div className="borde-arcoiris-dorado opacity-75" />

      <div className="max-w-7xl mx-auto px-4 pt-9 pb-7 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          {data.media?.logoUrl && !logoFailed && (
            <img
              key={data.media.logoUrl}
              src={data.media.logoUrl}
              alt="Escudo"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-14 w-14 object-contain"
            />
          )}
          <div>
            <h3 className="font-festiva text-base font-bold text-yellow-300">
              {data.nombre}
            </h3>
            <p className="text-xs text-purple-200/75">
              {data.subtitulo} • {data.ciudad}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 text-xs text-purple-300/80">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            Portal Oficial • Festividad {data.anioFestividad}
          </span>
          <button
            onClick={onOpenAdmin}
            className="px-3 py-1.5 rounded-md border border-yellow-500/30 hover:border-yellow-400 text-yellow-300 flex items-center gap-1.5 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Administración
          </button>
        </div>
      </div>

      <div className="border-t border-yellow-500/20 bg-[#0b0114]/90">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-yellow-300 flex items-center justify-center sm:justify-start gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-teal-300" />
              Creado por <span className="font-festiva tracking-wide">{creadorNombre}</span>
            </p>
            <p className="text-[11px] sm:text-xs text-purple-200/80">{creadorCta}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={'tel:+' + creadorWaPhone}
              className="px-3.5 py-2 rounded-xl border border-yellow-500/35 bg-purple-950/75 hover:border-yellow-400 text-yellow-200 text-xs font-semibold flex items-center gap-1.5 transition no-underline"
            >
              <Phone className="w-3.5 h-3.5 text-teal-300" />
              {creadorDisplay}
            </a>

            <a
              href={creadorWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition no-underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
`,

  'src/ui/GaleriaCarrusel.jsx': `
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
`,

  'src/modules/InicioView.jsx': `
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

  return (
    <div className="pb-12">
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

      {/* Carrusel de Fotos Responsive (Web y Celular) */}
      <GaleriaCarrusel
        fotos={data.galeria}
        titulo={'Galería ' + data.nombre}
      />
    </div>
  );
}
`,

  'src/modules/CuadrillaView.jsx': `
import React, { useState } from 'react';
import { Users, Search, Award, Heart } from 'lucide-react';

const ROLES = [
  'Todos',
  'Caporal',
  'Guiador',
  'Pampa',
  'Corochano',
  'Turco',
  'Dama',
  'Abanderado',
  'Cargadora',
];

export default function CuadrillaView({ data }) {
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const danzantes = data.danzantes || [];
  const filtrados = danzantes.filter((d) => {
    const matchRol = rolFiltro === 'Todos' || d.rol === rolFiltro;
    const matchTexto =
      d.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (d.cuadrilla || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      (d.rol || '').toLowerCase().includes(busqueda.toLowerCase());
    return matchRol && matchTexto;
  });

  const countByRol = (rol) =>
    rol === 'Todos' ? danzantes.length : danzantes.filter((d) => d.rol === rol).length;

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            Formación Oficial {data.anioFestividad}
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            La Cuadrilla
          </h2>
          <p className="text-xs text-purple-200/80 mt-1">
            Total registrados: <b className="text-yellow-300">{danzantes.length}</b> integrantes (incluyendo danzantes, personajes y cargadoras).
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-purple-300 absolute left-3 top-3" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar integrante o rol..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-purple-950/85 border border-yellow-500/30 text-sm text-white placeholder-purple-300/60 focus:outline-none focus:border-yellow-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {ROLES.map((rol) => (
          <button
            key={rol}
            onClick={() => setRolFiltro(rol)}
            className={
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ' +
              (rolFiltro === rol
                ? 'btn-dorado'
                : 'glass-morado text-purple-200 hover:border-yellow-400/60')
            }
          >
            <span>{rol === 'Cargadora' ? 'Cargadoras' : rol}</span>
            <span className="opacity-75 text-[10px]">({countByRol(rol)})</span>
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((d) => (
          <div
            key={d.id}
            className="glass-morado rounded-2xl p-5 flex items-center gap-4 hover:border-yellow-400/60 transition"
          >
            {d.fotoUrl ? (
              <img
                src={d.fotoUrl}
                alt={d.nombre}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-yellow-400/50 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-400/25 to-purple-700/45 border border-yellow-400/40 flex items-center justify-center text-yellow-300 shrink-0">
                {d.rol === 'Caporal' ? (
                  <Award className="w-6 h-6" />
                ) : d.rol === 'Cargadora' ? (
                  <Heart className="w-6 h-6 text-pink-300" />
                ) : (
                  <Users className="w-6 h-6" />
                )}
              </div>
            )}

            <div className="min-w-0">
              <span
                className={
                  'text-[10px] uppercase tracking-widest px-2 py-0.5 rounded font-bold ' +
                  (d.rol === 'Cargadora'
                    ? 'bg-pink-500/20 text-pink-200'
                    : 'bg-teal-500/20 text-teal-300')
                }
              >
                {d.rol}
              </span>
              <h3 className="font-festiva text-base font-bold text-white mt-1 truncate">
                {d.nombre}
              </h3>
              <p className="text-xs text-purple-200/75 truncate">
                {d.cuadrilla} • {d.estado}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filtrados.length === 0 && (
        <div className="glass-morado rounded-2xl p-8 text-center text-purple-200/80">
          No hay integrantes que coincidan con el filtro actual. Puedes agregarlos desde el Panel de Control.
        </div>
      )}
    </section>
  );
}
`,

  'src/canvas/InvitacionCanvas.jsx': `
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Sparkles,
  Shuffle,
  MessageCircle,
  Grid,
  Upload,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Phone,
} from 'lucide-react';
import {
  INVITACION_LAYOUT,
  MENSAJES_INVITACION,
  PASAJES_FE,
  PLANTILLAS_WHATSAPP,
  pickRandomIndex,
} from '../config/invitacionPresets';

function getDefaultWebUrl(configuredUrl) {
  if (configuredUrl) return configuredUrl;
  if (typeof window === 'undefined') return 'https://cofradiaburgos.vercel.app';
  const host = window.location.hostname || '';
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'https://cofradiaburgos.vercel.app';
  }
  return window.location.origin;
}

function formatPeruPhone(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (!digits) return '';
  if (digits.length === 9 && digits.startsWith('9')) {
    return '51' + digits;
  }
  return digits;
}

function normalizeImageUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('/')) return trimmed;

  let url = trimmed.replace(/^http:\\/\\//i, 'https://');
  const imgurSingle = url.match(
    /^https:\\/\\/(?:www\\.|m\\.)?imgur\\.com\\/([a-zA-Z0-9]{5,12})(?:\\/?|\\?.*)?$/i
  );
  if (imgurSingle && imgurSingle[1]) {
    url = 'https://i.imgur.com/' + imgurSingle[1] + '.png';
  }
  return url;
}

// Orden óptimo para Imgur: primero carga directa limpia (como en Parche 10), luego fetch Blob, y respaldo visual sin CORS
async function loadImageForCanvas(rawSrc) {
  const src = normalizeImageUrl(rawSrc);
  if (!src) return { img: null, tainted: false, cleanup: () => {} };

  const loadTag = (url, useCors) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      if (useCors) img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

  // 1. Locales o Base64
  if (src.startsWith('data:') || src.startsWith('/')) {
    try {
      const img = await loadTag(src, false);
      return { img, tainted: false, cleanup: () => {} };
    } catch {
      return { img: null, tainted: false, cleanup: () => {} };
    }
  }

  // 2. Carga directa Imgur con CORS (sin parámetros extra para evitar bloqueos de CDN)
  try {
    const img = await loadTag(src, true);
    return { img, tainted: false, cleanup: () => {} };
  } catch {
    // Sigue al siguiente intento
  }

  // 3. Si Chrome bloqueó por caché previa sin CORS, traer Blob fresco
  try {
    const resp = await fetch(src, {
      mode: 'cors',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    });
    if (resp.ok) {
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const img = await loadTag(objUrl, false);
      return {
        img,
        tainted: false,
        cleanup: () => URL.revokeObjectURL(objUrl),
      };
    }
  } catch {
    // Sigue al respaldo visual
  }

  // 4. Respaldo visual sin CORS (la tarjeta siempre se dibuja en pantalla)
  try {
    const img = await loadTag(src, false);
    return { img, tainted: true, cleanup: () => {} };
  } catch {
    return { img: null, tainted: false, cleanup: () => {} };
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth, maxLines = 5) {
  const words = (text || '').trim().split(/\\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        line = words.slice(i).join(' ');
        break;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCenteredWrappedText(ctx, text, centerX, boxY, boxH, maxWidth, lineHeight, maxLines = 5) {
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  const totalHeight = lines.length * lineHeight;
  let startY = boxY + (boxH - totalHeight) / 2 + lineHeight * 0.76;
  lines.forEach((ln) => {
    ctx.fillText(ln, centerX, startY, maxWidth);
    startY += lineHeight;
  });
}

function drawGuideOverlay(ctx) {
  const { width: W, height: H, zones } = INVITACION_LAYOUT;
  ctx.save();

  const drawBox = (z, color, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.font = 'bold 17px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(z.label, z.x + 8, z.y - 6);
  };

  drawBox(zones.devocion, '#2dd4bf', 'rgba(45, 212, 191, 0.14)');
  drawBox(zones.cintaNombre, '#38bdf8', 'rgba(56, 189, 248, 0.14)');
  drawBox(zones.mensaje, '#f472b6', 'rgba(244, 114, 182, 0.12)');
  drawBox(zones.pasaje, '#fde047', 'rgba(253, 224, 71, 0.12)');

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();

  ctx.restore();
}

export default function InvitacionCanvas({ data }) {
  const canvasRef = useRef(null);

  const modelos = useMemo(
    () => [
      {
        id: 1,
        nombre: data.media?.invitacionBg1Nombre || 'Modelo 1 • Imperial',
        url: normalizeImageUrl(
          data.media?.invitacionBg1Url ||
            data.media?.invitacionBgUrl ||
            data.media?.pageBgMobileUrl ||
            ''
        ),
      },
      {
        id: 2,
        nombre: data.media?.invitacionBg2Nombre || 'Modelo 2 • Gala Dorada',
        url: normalizeImageUrl(
          data.media?.invitacionBg2Url ||
            data.media?.pageBgDesktopUrl ||
            data.media?.pageBgMobileUrl ||
            ''
        ),
      },
      {
        id: 3,
        nombre: data.media?.invitacionBg3Nombre || 'Modelo 3 • Devoción 2027',
        url: normalizeImageUrl(
          data.media?.invitacionBg3Url ||
            data.media?.pageBgMobileUrl ||
            data.media?.pageBgDesktopUrl ||
            ''
        ),
      },
    ],
    [data.media]
  );

  const [modeloIdx, setModeloIdx] = useState(0);
  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [telefonoDestino, setTelefonoDestino] = useState('');
  const [msgIdx, setMsgIdx] = useState(() => pickRandomIndex(MENSAJES_INVITACION.length));
  const [pasajeIdx, setPasajeIdx] = useState(() => pickRandomIndex(PASAJES_FE.length));
  const [mensaje, setMensaje] = useState(() => MENSAJES_INVITACION[msgIdx]);
  const [pasaje, setPasaje] = useState(() => PASAJES_FE[pasajeIdx]);

  const [fondoTemporal, setFondoTemporal] = useState('');
  const [mostrarGuia, setMostrarGuia] = useState(false);
  const [verCalibracion, setVerCalibracion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [imagenCargadaOk, setImagenCargadaOk] = useState(true);

  const [waPreviewIdx, setWaPreviewIdx] = useState(() =>
    pickRandomIndex(PLANTILLAS_WHATSAPP.length)
  );
  const [copiado, setCopiado] = useState(false);
  const [aviso, setAviso] = useState('');

  const mostrarEscudo = data.media?.invitacionMostrarEscudo === true;
  const mostrarCajas = data.media?.invitacionMostrarCajas === true;

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('400 44px "Great Vibes"'),
        document.fonts.load('700 56px "Playfair Display"'),
        document.fonts.load('600 42px "Cormorant Garamond"'),
        document.fonts.load('italic 600 36px "Cormorant Garamond"'),
        document.fonts.load('600 22px "Cinzel"'),
      ])
        .then(() => {
          if (active) setFontsLoaded(true);
        })
        .catch(() => {
          if (active) setFontsLoaded(true);
        });
    } else {
      setFontsLoaded(true);
    }
    return () => {
      active = false;
    };
  }, []);

  const modeloActual = modelos[modeloIdx] || modelos[0];
  const fondoActivo = fondoTemporal || modeloActual.url;
  const webUrlOficial = getDefaultWebUrl(data.media?.invitacionWebUrl);

  const mensajeWhatsappActual = useMemo(() => {
    const fn = PLANTILLAS_WHATSAPP[waPreviewIdx] || PLANTILLAS_WHATSAPP[0];
    return fn({
      anio: data.anioFestividad || '2027',
      cuadrilla: data.nombre || 'Asociación Folklórica Señor de Burgos',
      webUrl: webUrlOficial,
    });
  }, [data, webUrlOficial, waPreviewIdx]);

  const mezclarMensaje = () => {
    const next = pickRandomIndex(MENSAJES_INVITACION.length, msgIdx);
    setMsgIdx(next);
    setMensaje(MENSAJES_INVITACION[next]);
  };

  const mezclarPasaje = () => {
    const next = pickRandomIndex(PASAJES_FE.length, pasajeIdx);
    setPasajeIdx(next);
    setPasaje(PASAJES_FE[next]);
  };

  const mezclarTodo = () => {
    mezclarMensaje();
    mezclarPasaje();
    setWaPreviewIdx((prev) => pickRandomIndex(PLANTILLAS_WHATSAPP.length, prev));
  };

  const handleSelectModelo = (idx) => {
    setModeloIdx(idx);
    setFondoTemporal('');
    setAviso('');
  };

  const handleProbarFondoLocal = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFondoTemporal(reader.result);
      setAviso(
        'Vista previa cargada. Si calza exacto, súbela en Panel de Control → "Invitaciones (3)" y guarda en la nube.'
      );
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let cancelled = false;
    let cleanupBg = () => {};
    let cleanupLogo = () => {};

    const renderCanvas = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const { width: W, height: H, zones } = INVITACION_LAYOUT;

      const [bgRes, logoRes] = await Promise.all([
        loadImageForCanvas(fondoActivo),
        mostrarEscudo
          ? loadImageForCanvas(data.media?.logoUrl)
          : Promise.resolve({ img: null, tainted: false, cleanup: () => {} }),
      ]);

      cleanupBg = bgRes.cleanup;
      cleanupLogo = logoRes.cleanup;

      if (cancelled) {
        cleanupBg();
        cleanupLogo();
        return;
      }

      setImagenCargadaOk(Boolean(bgRes.img || !fondoActivo));

      ctx.fillStyle = data.theme.primaryDark || '#160424';
      ctx.fillRect(0, 0, W, H);

      if (bgRes.img) {
        const scale = Math.max(W / bgRes.img.width, H / bgRes.img.height);
        const nw = bgRes.img.width * scale;
        const nh = bgRes.img.height * scale;
        ctx.drawImage(bgRes.img, (W - nw) / 2, (H - nh) / 2, nw, nh);
      }

      if (mostrarEscudo && logoRes.img) {
        const maxSize = 360;
        const ratio = Math.min(maxSize / logoRes.img.width, maxSize / logoRes.img.height);
        const dw = logoRes.img.width * ratio;
        const dh = logoRes.img.height * ratio;
        ctx.save();
        ctx.shadowColor = 'rgba(229, 185, 76, 0.45)';
        ctx.shadowBlur = 24;
        ctx.drawImage(logoRes.img, (W - dw) / 2, 160, dw, dh);
        ctx.restore();
      }

      ctx.textAlign = 'center';

      if (mostrarCajas) {
        const drawSoftBox = (z, border) => {
          ctx.save();
          drawRoundedRect(ctx, z.x - 16, z.y - 10, z.w + 32, z.h + 20, 22);
          ctx.fillStyle = 'rgba(20, 4, 36, 0.62)';
          ctx.fill();
          ctx.strokeStyle = border;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        };
        drawSoftBox(zones.cintaNombre, 'rgba(229, 185, 76, 0.55)');
        drawSoftBox(zones.mensaje, 'rgba(229, 185, 76, 0.32)');
        drawSoftBox(zones.pasaje, 'rgba(0, 191, 165, 0.45)');
      }

      // 1A. "Con especial devoción para:"
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(14, 2, 26, 0.95)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;

      const devGrad = ctx.createLinearGradient(0, zones.devocion.y, 0, zones.devocion.baselineY);
      devGrad.addColorStop(0, '#fff7d6');
      devGrad.addColorStop(0.55, '#f6d365');
      devGrad.addColorStop(1, '#e0a938');

      ctx.fillStyle = devGrad;
      ctx.font = '400 44px "Great Vibes", cursive';
      ctx.fillText('Con especial devoción para:', W / 2, zones.devocion.baselineY);
      ctx.restore();

      // 1B. Nombre centrado en cinta
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(10, 1, 20, 0.95)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 3;

      const nombreTexto = (invitado || 'Familia y Amigos Devotos').trim();
      const maxNombreWidth = zones.cintaNombre.w - 36;
      let fontSize = 58;
      ctx.font = '700 ' + fontSize + 'px "Playfair Display", Georgia, serif';
      while (ctx.measureText(nombreTexto).width > maxNombreWidth && fontSize > 34) {
        fontSize -= 2;
        ctx.font = '700 ' + fontSize + 'px "Playfair Display", Georgia, serif';
      }

      const nameGrad = ctx.createLinearGradient(
        0,
        zones.cintaNombre.centerY - 28,
        0,
        zones.cintaNombre.centerY + 28
      );
      nameGrad.addColorStop(0, '#ffffff');
      nameGrad.addColorStop(0.68, '#fff7dc');
      nameGrad.addColorStop(1, '#f3d078');

      ctx.fillStyle = nameGrad;
      ctx.fillText(nombreTexto, W / 2, zones.cintaNombre.centerY, maxNombreWidth);
      ctx.restore();

      // 2. Mensaje de invitación
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(10, 2, 22, 0.95)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;

      ctx.fillStyle = '#fdf4ff';
      ctx.font = '600 43px "Cormorant Garamond", Georgia, serif';
      drawCenteredWrappedText(
        ctx,
        mensaje,
        W / 2,
        zones.mensaje.y,
        zones.mensaje.h,
        zones.mensaje.w,
        52,
        5
      );
      ctx.restore();

      // 3. Mensaje bíblico / fe
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(10, 2, 22, 0.95)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;

      ctx.fillStyle = '#fae19c';
      ctx.font = 'italic 600 37px "Cormorant Garamond", Georgia, serif';
      drawCenteredWrappedText(
        ctx,
        '“' + (pasaje.texto || '') + '”',
        W / 2,
        zones.pasaje.y,
        zones.pasaje.h - 42,
        zones.pasaje.w,
        44,
        3
      );

      if (pasaje.ref) {
        ctx.fillStyle = '#f3e8ff';
        ctx.font = '600 22px "Cinzel", Georgia, serif';
        ctx.fillText('— ' + pasaje.ref + ' —', W / 2, zones.pasaje.y + zones.pasaje.h - 10);
      }
      ctx.restore();

      if (mostrarGuia) {
        drawGuideOverlay(ctx);
      }
    };

    renderCanvas();

    return () => {
      cancelled = true;
      cleanupBg();
      cleanupLogo();
    };
  }, [
    data,
    invitado,
    mensaje,
    pasaje,
    fondoActivo,
    mostrarGuia,
    fontsLoaded,
    mostrarEscudo,
    mostrarCajas,
  ]);

  const exportarCanvasBlob = (mime = 'image/jpeg', quality = 0.94) =>
    new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      try {
        canvas.toBlob((blob) => resolve(blob), mime, quality);
      } catch {
        resolve(null);
      }
    });

  const descargarBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const descargarTarjeta = async () => {
    const blob = await exportarCanvasBlob('image/png', 1);
    if (!blob) {
      setAviso(
        'El servidor externo de esa imagen bloquea la descarga directa (CORS). Sube el modelo desde tu PC en Panel de Control → "Invitaciones (3)" para exportarla sin bloqueos.'
      );
      return;
    }
    descargarBlob(
      blob,
      'invitacion-modelo-' + (modeloIdx + 1) + '-' + (data.id || 'burgos') + '.png'
    );
  };

  const enviarFotoYMensajeWhatsapp = async () => {
    setEnviando(true);
    setAviso('');

    const textoEnvio = mensajeWhatsappActual;
    const phone = formatPeruPhone(telefonoDestino);
    const fileName =
      'invitacion-' + (data.id || 'cuadrilla') + '-' + (data.anioFestividad || '2027') + '.jpg';

    try {
      const jpgBlob = await exportarCanvasBlob('image/jpeg', 0.94);

      if (!jpgBlob) {
        setAviso(
          'No se pudo exportar la foto por bloqueo CORS de ese enlace externo. Sube el modelo desde tu PC en Panel de Control → "Invitaciones (3)" para enviarla siempre sin bloqueos.'
        );
        setEnviando(false);
        return;
      }

      const file = new File([jpgBlob], fileName, { type: 'image/jpeg' });

      const puedeCompartirFoto =
        !phone &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (puedeCompartirFoto) {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(textoEnvio);
          }
        } catch {
          // Ignorar
        }

        await navigator.share({
          title: 'Invitación ' + (data.nombre || 'Cuadrilla'),
          text: textoEnvio,
          files: [file],
        });

        setWaPreviewIdx((prev) => pickRandomIndex(PLANTILLAS_WHATSAPP.length, prev));
        setEnviando(false);
        return;
      }

      let fotoCopiada = false;
      try {
        const pngBlob = await exportarCanvasBlob('image/png', 1);
        if (pngBlob && navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([
            new window.ClipboardItem({ 'image/png': pngBlob }),
          ]);
          fotoCopiada = true;
        }
      } catch {
        fotoCopiada = false;
      }

      descargarBlob(jpgBlob, fileName);

      const waUrl = phone
        ? 'https://api.whatsapp.com/send?phone=' + phone + '&text=' + encodeURIComponent(textoEnvio)
        : 'https://api.whatsapp.com/send?text=' + encodeURIComponent(textoEnvio);

      setAviso(
        fotoCopiada
          ? '✔ Fotografía copiada y descargada. En WhatsApp Web solo presiona Ctrl + V (pegar) junto al mensaje y pulsa Enviar.'
          : '✔ Fotografía descargada (' +
              fileName +
              '). Adjúntala en el chat de WhatsApp que se acaba de abrir junto al mensaje.'
      );

      const a = document.createElement('a');
      a.href = waUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setWaPreviewIdx((prev) => pickRandomIndex(PLANTILLAS_WHATSAPP.length, prev));
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        setAviso('No se pudo abrir el menú de compartir. Puedes descargar la imagen y enviarla por WhatsApp.');
      }
    } finally {
      setEnviando(false);
    }
  };

  const copiarMensajeWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(mensajeWhatsappActual);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      setAviso('No se pudo copiar automáticamente.');
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            Formato Estado de WhatsApp • 1080 × 1920 px (9:16)
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            Crear Invitación Oficial {data.anioFestividad}
          </h2>
        </div>

        <button
          type="button"
          onClick={mezclarTodo}
          className="px-4 py-2.5 rounded-xl bg-yellow-400/15 border border-yellow-400/50 text-yellow-200 text-xs font-bold uppercase tracking-wider hover:bg-yellow-400/25 flex items-center gap-2 self-start"
        >
          <Shuffle className="w-4 h-4" />
          Mensaje y pasaje aleatorio
        </button>
      </div>

      {aviso && (
        <div className="mb-6 p-3.5 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-100 text-xs sm:text-sm">
          {aviso}
        </div>
      )}

      {!imagenCargadaOk && (
        <div className="mb-6 p-3.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-100 text-xs sm:text-sm">
          No se pudo cargar la imagen del <b>{modeloActual.nombre}</b>. Verifica en el Panel de Control que el enlace sea directo (<code>https://i.imgur.com/....jpg</code> o <code>.png</code>) o súbela desde tu PC.
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-5">
          {/* SELECTOR DE 3 MODELOS */}
          <div className="glass-morado rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-wider text-yellow-300 font-bold flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-teal-300" />
                1. Elige el modelo de tu tarjeta
              </label>
              <span className="text-[11px] text-teal-300 font-semibold">
                {fondoTemporal ? 'Prueba local' : modeloActual.nombre}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {modelos.map((m, idx) => {
                const active = !fondoTemporal && modeloIdx === idx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectModelo(idx)}
                    className={
                      'group relative rounded-xl overflow-hidden border-2 transition-all text-left ' +
                      (active
                        ? 'border-yellow-400 ring-2 ring-yellow-400/40 scale-[1.02] shadow-[0_0_20px_rgba(229,185,76,0.35)]'
                        : 'border-purple-500/35 hover:border-yellow-400/60 opacity-85 hover:opacity-100')
                    }
                  >
                    <div className="aspect-[9/14] w-full bg-[#1a052c] relative overflow-hidden">
                      {m.url && (
                        <img
                          key={m.url}
                          src={m.url}
                          alt={m.nombre}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2">
                        <p className="text-[10px] sm:text-[11px] font-bold text-yellow-200 leading-tight line-clamp-2">
                          {m.nombre}
                        </p>
                      </div>
                      {active && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-yellow-400 text-[#1c052b] flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="glass-morado rounded-2xl p-6 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold block mb-1.5">
                2. Con especial devoción para (Nombre o Familia)
              </label>
              <input
                type="text"
                value={invitado}
                onChange={(e) => setInvitado(e.target.value)}
                placeholder="Ej. José Vizcarra Ramírez"
                className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold">
                  3. Mensaje dentro de la Tarjeta
                </label>
                <button
                  type="button"
                  onClick={mezclarMensaje}
                  className="text-[11px] text-teal-300 hover:text-teal-200 flex items-center gap-1 font-semibold"
                >
                  <Shuffle className="w-3 h-3" />
                  Otro mensaje
                </button>
              </div>
              <textarea
                rows={3}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs uppercase tracking-wider text-teal-300 font-semibold">
                  4. Mensaje Bíblico / Reflexión de Fe
                </label>
                <button
                  type="button"
                  onClick={mezclarPasaje}
                  className="text-[11px] text-yellow-300 hover:text-yellow-200 flex items-center gap-1 font-semibold"
                >
                  <Shuffle className="w-3 h-3" />
                  Otro pasaje
                </button>
              </div>
              <textarea
                rows={2}
                value={pasaje.texto}
                onChange={(e) => setPasaje({ ...pasaje, texto: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-teal-400/35 text-xs sm:text-sm text-white focus:outline-none focus:border-teal-300"
              />
              <input
                type="text"
                value={pasaje.ref}
                onChange={(e) => setPasaje({ ...pasaje, ref: e.target.value })}
                placeholder="Referencia (ej. Salmos 150:4)"
                className="mt-2 w-full px-3 py-1.5 rounded-lg bg-purple-950/80 border border-teal-400/25 text-xs text-teal-200 focus:outline-none"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/35 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                  Mensaje que acompaña la foto en WhatsApp
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setWaPreviewIdx((prev) => pickRandomIndex(PLANTILLAS_WHATSAPP.length, prev))
                  }
                  className="text-[11px] text-yellow-300 hover:text-yellow-200 flex items-center gap-1 font-semibold"
                >
                  <Shuffle className="w-3 h-3" />
                  Cambiar texto
                </button>
              </div>
              <p className="text-xs text-emerald-100/90 whitespace-pre-line leading-relaxed">
                {mensajeWhatsappActual}
              </p>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-purple-200/85 font-semibold flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-emerald-300" />
                Celular WhatsApp (déjalo vacío en celular para enviar Foto + Mensaje directo)
              </label>
              <input
                type="tel"
                value={telefonoDestino}
                onChange={(e) => setTelefonoDestino(e.target.value)}
                placeholder="Opcional: ej. 987654321"
                className="w-full px-3.5 py-2 rounded-xl bg-purple-950/90 border border-emerald-500/30 text-sm text-white placeholder-purple-300/50 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="button"
              onClick={enviarFotoYMensajeWhatsapp}
              disabled={enviando}
              className="w-full py-3.5 px-5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white shadow-[0_8px_24px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-5 h-5" />
              {enviando
                ? 'Preparando fotografía...'
                : 'Enviar Foto + Mensaje por WhatsApp'}
            </button>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={descargarTarjeta}
                className="btn-dorado py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar Tarjeta 9:16
              </button>

              <button
                type="button"
                onClick={copiarMensajeWhatsapp}
                className="py-2.5 px-4 rounded-xl border border-yellow-500/40 bg-purple-950/75 hover:bg-purple-900/75 text-yellow-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                {copiado ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copiado ? 'Mensaje copiado' : 'Copiar mensaje WhatsApp'}
              </button>
            </div>
          </div>

          <div className="glass-morado rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setVerCalibracion(!verCalibracion)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-purple-950/40 transition"
            >
              <span className="font-festiva text-xs sm:text-sm font-bold text-yellow-300 flex items-center gap-2">
                <Grid className="w-4 h-4 text-teal-300" />
                Probar otro fondo / Ver zonas de texto
              </span>
              {verCalibracion ? (
                <ChevronUp className="w-4 h-4 text-yellow-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-yellow-300" />
              )}
            </button>

            {verCalibracion && (
              <div className="px-5 pb-5 pt-2 space-y-3 border-t border-yellow-500/20">
                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg bg-purple-950/60 border border-purple-500/25 text-xs text-purple-100">
                  <input
                    type="checkbox"
                    checked={mostrarGuia}
                    onChange={(e) => setMostrarGuia(e.target.checked)}
                    className="accent-teal-400 w-4 h-4"
                  />
                  <span>Mostrar guías de las zonas de texto</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400/15 border border-yellow-400/45 text-yellow-200 text-xs font-semibold cursor-pointer hover:bg-yellow-400/25">
                    <Upload className="w-3.5 h-3.5" />
                    Probar diseño desde PC
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleProbarFondoLocal(e.target.files?.[0])}
                    />
                  </label>

                  {fondoTemporal && (
                    <button
                      type="button"
                      onClick={() => setFondoTemporal('')}
                      className="text-xs text-rose-300 underline"
                    >
                      Volver a los 3 modelos
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="glass-morado p-3 sm:p-4 rounded-[2rem] w-full max-w-[360px] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between px-2 pb-2 text-[10px] uppercase tracking-widest text-purple-200/80">
              <span>{fondoTemporal ? 'Prueba Local' : modeloActual.nombre}</span>
              <span className="text-teal-300 font-mono">1080 × 1920</span>
            </div>
            <canvas
              ref={canvasRef}
              width={INVITACION_LAYOUT.width}
              height={INVITACION_LAYOUT.height}
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
          </div>
          <p className="text-[11px] text-purple-200/80 text-center mt-3 max-w-sm">
            En celular, al tocar <b>Enviar Foto + Mensaje por WhatsApp</b> se abre WhatsApp con la fotografía y el enlace del programa listos para enviar o subir a tu Estado.
          </p>
        </div>
      </div>
    </section>
  );
}
`,

  'src/modules/AdminPanelView.jsx': `
import React, { useEffect, useState } from 'react';
import {
  Lock,
  Save,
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
  Ticket,
  Music,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Camera,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { FIREBASE_CONFIG, PORTAL_ID } from '../config/firebaseConfig';
import { fetchCuadrillaFromServer } from '../services/storageService';

const PRESET_WEB_FONDO = 'https://i.imgur.com/s7kHJWr.png';
const PRESET_WEB_FRENTE = 'https://i.imgur.com/J8lblxj.png';
const PRESET_MOVIL_FONDO = 'https://i.imgur.com/zjDAPys.png';
const PRESET_MOVIL_FRENTE = 'https://i.imgur.com/n1x3onb.png';
const DEFAULT_SECURE_PIN = '@burgos2027@';

const ROLES_CUADRILLA = [
  'Caporal',
  'Guiador',
  'Pampa',
  'Corochano',
  'Turco',
  'Dama',
  'Abanderado',
  'Cargadora',
];

function normalizeImgurUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('/')) return trimmed;
  let url = trimmed.replace(/^http:\\/\\//i, 'https://');
  const single = url.match(
    /^https:\\/\\/(?:www\\.|m\\.)?imgur\\.com\\/([a-zA-Z0-9]{5,12})(?:\\/?|\\?.*)?$/i
  );
  if (single && single[1]) {
    url = 'https://i.imgur.com/' + single[1] + '.png';
  }
  return url;
}

function isImgurAlbumUrl(raw) {
  return /imgur\\.com\\/(?:a|gallery)\\//i.test((raw || '').trim());
}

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

// Miniatura inteligente con estado real de carga (nunca se queda oculta al cambiar de URL)
function PreviewImg({ src, alt, className, onStatus }) {
  const [state, setState] = useState('loading');

  useEffect(() => {
    if (!src) {
      setState('empty');
      onStatus?.('empty');
    } else {
      setState('loading');
    }
  }, [src]);

  if (!src) {
    return (
      <div
        className={
          className +
          ' flex items-center justify-center text-[10px] text-purple-300/60 bg-[#160424]'
        }
      >
        Sin foto
      </div>
    );
  }

  return (
    <div className={className + ' relative overflow-hidden bg-[#160424]'}>
      <img
        key={src}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => {
          setState('ok');
          onStatus?.('ok');
        }}
        onError={() => {
          setState('error');
          onStatus?.('error');
        }}
        className={
          'w-full h-full ' +
          (alt === 'Escudo' ? 'object-contain ' : 'object-cover ') +
          (state === 'error' ? 'opacity-15' : 'opacity-100')
        }
      />
      {state === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-rose-950/80 text-[10px] font-bold text-rose-200 text-center px-1">
          No carga
        </div>
      )}
    </div>
  );
}

export default function AdminPanelView({ data, cloudStatus, onSave }) {
  const [pinInput, setPinInput] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showConfigPass, setShowConfigPass] = useState(false);
  const [auth, setAuth] = useState(false);
  const [checkingLogin, setCheckingLogin] = useState(false);

  const [tab, setTab] = useState('fondos');
  const [form, setForm] = useState(data);
  const [loadedRevision, setLoadedRevision] = useState(() => Number(data.dataRevision) || 0);
  const [serverSynced, setServerSynced] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastVerifiedInfo, setLastVerifiedInfo] = useState(null);
  const [conflictAlert, setConflictAlert] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: 'ok', text: '' });
  const [imgStatus, setImgStatus] = useState({});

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

  // Estados para el Carrusel de Fotos (Galería 20+)
  const [nuevaFotoUrl, setNuevaFotoUrl] = useState('');
  const [nuevaFotoTitulo, setNuevaFotoTitulo] = useState('');
  const [bulkUrlsText, setBulkUrlsText] = useState('');

  useEffect(() => {
    if (!auth || !hasUnsavedChanges) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [auth, hasUnsavedChanges]);

  const liveRevision = Number(data.dataRevision) || 0;
  const hayNuevaVersionExterna = auth && serverSynced && liveRevision > loadedRevision;

  const notify = (text, type = 'ok', ms = 5500) => {
    setStatusMsg({ type, text });
    if (ms > 0) {
      setTimeout(() => setStatusMsg({ type: 'ok', text: '' }), ms);
    }
  };

  const updateForm = (updater) => {
    setForm(updater);
    setHasUnsavedChanges(true);
    setConflictAlert(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setCheckingLogin(true);
    setStatusMsg({ type: 'ok', text: '' });

    const serverRes = await fetchCuadrillaFromServer();
    setCheckingLogin(false);

    if (!serverRes.ok) {
      notify(serverRes.error || 'No se pudo verificar el servidor de Firebase.', 'error', 7000);
      return;
    }

    const expectedPin =
      !serverRes.data.adminPin || serverRes.data.adminPin === '2027'
        ? DEFAULT_SECURE_PIN
        : serverRes.data.adminPin;

    if (pinInput.trim() !== expectedPin) {
      notify('Contraseña incorrecta.', 'error', 4000);
      return;
    }

    setForm(serverRes.data);
    setLoadedRevision(Number(serverRes.revision) || 0);
    setServerSynced(true);
    setHasUnsavedChanges(false);
    setConflictAlert(null);
    setAuth(true);
    setPinInput('');
    notify(
      '✔ Conectado al servidor real de Firebase (Rev. #' + (serverRes.revision || 0) + ').',
      'ok',
      4000
    );
  };

  const handleSincronizarDesdeServidor = async () => {
    setSaving(true);
    const serverRes = await fetchCuadrillaFromServer();
    setSaving(false);

    if (!serverRes.ok) {
      notify(serverRes.error || 'Error al sincronizar desde Firebase.', 'error', 6500);
      return;
    }

    setForm(serverRes.data);
    setLoadedRevision(Number(serverRes.revision) || 0);
    setServerSynced(true);
    setHasUnsavedChanges(false);
    setConflictAlert(null);
    notify(
      '✔ Últimos datos descargados directamente del servidor Firebase (Rev. #' +
        (serverRes.revision || 0) +
        ').',
      'ok',
      5000
    );
  };

  const handleGuardar = async (forceOverwrite = false) => {
    if (!serverSynced) {
      notify(
        'Pulsa "Sincronizar Nube" antes de guardar para proteger los datos actuales.',
        'error',
        6500
      );
      return;
    }

    setSaving(true);
    const res = await onSave(form, {
      expectedRevision: loadedRevision,
      forceOverwrite,
    });
    setSaving(false);

    if (res && res.conflict) {
      setConflictAlert(res.error);
      notify(res.error, 'error', 9000);
      return;
    }

    if (!res || res.ok === false) {
      notify(res?.error || 'Error: Firebase no confirmó el guardado.', 'error', 8000);
      return;
    }

    const newRev = Number(res.revision) || loadedRevision + 1;
    setLoadedRevision(newRev);
    setForm((prev) => ({ ...prev, dataRevision: newRev }));
    setHasUnsavedChanges(false);
    setConflictAlert(null);
    setLastVerifiedInfo({
      revision: newRev,
      savedAt: res.savedAt,
      danzantes: res.danzantesCount,
      mayordomia: res.mayordomiaCount,
      galeria: res.galeriaCount,
    });
    notify(
      '✔ VERIFICADO EN SERVIDOR FIREBASE (Rev. #' +
        newRev +
        ' • ' +
        res.savedAt +
        ' • ' +
        res.danzantesCount +
        ' integrantes • ' +
        (res.galeriaCount || 0) +
        ' fotos en carrusel).',
      'ok',
      6500
    );
  };

  const exportarRespaldoJson = () => {
    try {
      const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'respaldo-' + (form.id || PORTAL_ID) + '-rev' + loadedRevision + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Copia de respaldo descargada en tu PC.', 'ok', 3500);
    } catch {
      notify('No se pudo exportar el archivo de respaldo.', 'error');
    }
  };

  const aplicarCuatroCapasOficiales = () => {
    updateForm((prev) => ({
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
    notify('4 capas oficiales cargadas. Presiona "Guardar en Nube" para confirmar.');
  };

  const intercambiarPar = (fondoKey, frenteKey, etiqueta) => {
    updateForm((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        [fondoKey]: prev.media[frenteKey],
        [frenteKey]: prev.media[fondoKey],
      },
    }));
    notify('Capas intercambiadas en ' + etiqueta + '. Pulsa "Guardar en Nube".');
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    try {
      const keepAlpha =
        field === 'logoUrl' ||
        field === 'capaFrenteDesktopUrl' ||
        field === 'capaFrenteMobileUrl';
      const maxW =
        field === 'logoUrl'
          ? 550
          : field.startsWith('invitacionBg')
          ? 1080
          : field.includes('Mobile')
          ? 960
          : 1360;
      const dataUrl = await compressImageFile(
        file,
        maxW,
        keepAlpha ? 0.85 : 0.78,
        keepAlpha
      );
      updateForm((prev) => ({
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
    updateForm((prev) => ({
      ...prev,
      danzantes: [...prev.danzantes, { id: Date.now(), ...nuevoDanzante }],
    }));
    setNuevoDanzante({
      nombre: '',
      rol: nuevoDanzante.rol,
      cuadrilla: nuevoDanzante.rol === 'Cargadora' ? 'Cargadoras del Niño' : 'Fila A (Derecha)',
      estado: 'Confirmado',
    });
  };

  const actualizarDanzante = (id, key, val) => {
    updateForm((prev) => ({
      ...prev,
      danzantes: prev.danzantes.map((d) => (d.id === id ? { ...d, [key]: val } : d)),
    }));
  };

  const eliminarDanzante = (id) => {
    updateForm((prev) => ({
      ...prev,
      danzantes: prev.danzantes.filter((d) => d.id !== id),
    }));
  };

  const agregarMayordomo = () => {
    if (!nuevoMayordomo.nombre.trim()) return;
    updateForm((prev) => ({
      ...prev,
      mayordomia: [...(prev.mayordomia || []), { id: Date.now(), ...nuevoMayordomo }],
    }));
    setNuevoMayordomo({ ...nuevoMayordomo, nombre: '', detalle: '' });
  };

  const eliminarMayordomo = (id) => {
    updateForm((prev) => ({
      ...prev,
      mayordomia: (prev.mayordomia || []).filter((m) => m.id !== id),
    }));
  };

  const agregarActividadDia = () => {
    if (!nuevaAct.hora.trim() || !nuevaAct.titulo.trim()) return;
    updateForm((prev) => {
      const dias = [...(prev.programaDias || [])];
      const target = { ...dias[diaProgramaIdx] };
      target.actividades = [...(target.actividades || []), { ...nuevaAct }];
      dias[diaProgramaIdx] = target;
      return { ...prev, programaDias: dias };
    });
    setNuevaAct({ hora: '', titulo: '', lugar: '' });
  };

  const eliminarActividadDia = (actIdx) => {
    updateForm((prev) => {
      const dias = [...(prev.programaDias || [])];
      const target = { ...dias[diaProgramaIdx] };
      target.actividades = (target.actividades || []).filter((_, i) => i !== actIdx);
      dias[diaProgramaIdx] = target;
      return { ...prev, programaDias: dias };
    });
  };

  // === FUNCIONES DE GALERÍA (CARRUSEL 20+ FOTOS) ===
  const agregarFotoGaleria = () => {
    const clean = normalizeImgurUrl(nuevaFotoUrl);
    if (!clean) return;
    updateForm((prev) => ({
      ...prev,
      galeria: [
        ...(prev.galeria || []),
        { id: Date.now(), url: clean, titulo: nuevaFotoTitulo.trim() },
      ],
    }));
    setNuevaFotoUrl('');
    setNuevaFotoTitulo('');
  };

  const agregarFotosMasivas = () => {
    const lines = bulkUrlsText
      .split(/[\\r\\n]+/)
      .map((ln) => normalizeImgurUrl(ln))
      .filter((u) => u && (u.startsWith('http://') || u.startsWith('https://')));

    if (lines.length === 0) {
      notify('Pega al menos un enlace válido (uno por línea).', 'error', 3500);
      return;
    }

    const baseTime = Date.now();
    const nuevas = lines.map((url, idx) => ({
      id: baseTime + idx,
      url,
      titulo: '',
    }));

    updateForm((prev) => ({
      ...prev,
      galeria: [...(prev.galeria || []), ...nuevas],
    }));
    setBulkUrlsText('');
    notify('✔ Se agregaron ' + nuevas.length + ' fotos al carrusel. Pulsa "Guardar en Nube".');
  };

  const actualizarFotoGaleria = (id, key, val) => {
    updateForm((prev) => ({
      ...prev,
      galeria: (prev.galeria || []).map((f) => (f.id === id ? { ...f, [key]: val } : f)),
    }));
  };

  const moverFotoGaleria = (index, dir) => {
    updateForm((prev) => {
      const list = [...(prev.galeria || [])];
      const nextIdx = index + dir;
      if (nextIdx < 0 || nextIdx >= list.length) return prev;
      const tmp = list[index];
      list[index] = list[nextIdx];
      list[nextIdx] = tmp;
      return { ...prev, galeria: list };
    });
  };

  const eliminarFotoGaleria = (id) => {
    updateForm((prev) => ({
      ...prev,
      galeria: (prev.galeria || []).filter((f) => f.id !== id),
    }));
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
            Acceso exclusivo de administración • <b>{FIREBASE_CONFIG.projectId}</b>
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

          <div className="relative mb-4">
            <input
              type={showLoginPass ? 'text' : 'password'}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Contraseña de administrador"
              autoComplete="current-password"
              className="w-full px-4 py-3 pr-11 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-center text-white tracking-wider focus:outline-none focus:border-yellow-400"
            />
            <button
              type="button"
              onClick={() => setShowLoginPass(!showLoginPass)}
              className="absolute right-3 top-3 text-purple-300 hover:text-yellow-300"
              aria-label="Mostrar u ocultar contraseña"
            >
              {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {statusMsg.text && (
            <p className="text-xs text-rose-300 mb-3 bg-rose-500/15 border border-rose-400/30 rounded-lg p-2.5">
              {statusMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={checkingLogin}
            className="btn-dorado w-full py-3 rounded-xl text-sm uppercase disabled:opacity-60"
          >
            {checkingLogin ? 'Verificando servidor Firebase...' : 'Ingresar al Panel'}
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
            <p className="text-xs uppercase tracking-[0.25em] text-teal-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Panel Protegido
            </p>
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
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-yellow-400/40 bg-yellow-400/10 text-yellow-200 text-[11px] font-mono">
              Copia local: Rev. #{loadedRevision}
            </span>
          </div>
          <h2 className="font-festiva text-3xl font-bold text-yellow-300">
            Panel de Control — {form.nombre}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSincronizarDesdeServidor}
            disabled={saving}
            className="px-3.5 py-2.5 rounded-xl border border-teal-400/45 text-teal-200 text-xs uppercase flex items-center gap-1.5 hover:bg-teal-500/15 disabled:opacity-50"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (saving ? 'animate-spin' : '')} />
            Sincronizar Nube
          </button>

          <button
            type="button"
            onClick={exportarRespaldoJson}
            className="px-3.5 py-2.5 rounded-xl border border-purple-400/40 text-purple-100 text-xs uppercase flex items-center gap-1.5 hover:border-yellow-400/60 hover:text-yellow-200"
          >
            <Download className="w-3.5 h-3.5" />
            Copia PC
          </button>

          <button
            type="button"
            onClick={() => handleGuardar(false)}
            disabled={saving || !serverSynced || cloudStatus?.state === 'error'}
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving
              ? 'Verificando en servidor...'
              : hasUnsavedChanges
              ? 'Guardar en Nube *'
              : 'Guardar en Nube'}
          </button>
        </div>
      </div>

      {hasUnsavedChanges && !conflictAlert && (
        <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            Tienes cambios pendientes. Presiona <b>"Guardar en Nube"</b> y espera el sello verde de verificación antes de salir.
          </span>
          <button
            type="button"
            onClick={() => handleGuardar(false)}
            disabled={saving}
            className="btn-dorado px-4 py-1.5 rounded-lg text-xs uppercase"
          >
            Guardar ahora
          </button>
        </div>
      )}

      {(hayNuevaVersionExterna || conflictAlert) && (
        <div className="p-4 rounded-xl bg-rose-500/20 border border-rose-400/60 text-rose-100 text-xs sm:text-sm space-y-2.5">
          <p className="font-bold flex items-center gap-2 text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Candado Anti-Sobrescritura Activado
          </p>
          <p>
            {conflictAlert ||
              'Se detectó que otra persona guardó datos más nuevos en Firebase (Rev. #' +
                liveRevision +
                '). Sincroniza primero para no borrar su trabajo.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSincronizarDesdeServidor}
              className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#11031c] font-bold text-xs uppercase"
            >
              Cargar últimos datos de la nube
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    '¿Seguro que deseas sobrescribir los cambios más recientes que guardó otra persona en la nube?'
                  )
                ) {
                  handleGuardar(true);
                }
              }}
              className="px-4 py-2 rounded-lg border border-rose-300/60 text-rose-100 hover:bg-rose-500/25 text-xs uppercase"
            >
              Forzar mi versión
            </button>
          </div>
        </div>
      )}

      {lastVerifiedInfo && !hasUnsavedChanges && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 text-xs flex flex-wrap items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>
            <b>Escritura confirmada en el servidor de Firebase</b> — Rev. #{lastVerifiedInfo.revision}{' '}
            a las {lastVerifiedInfo.savedAt} ({lastVerifiedInfo.danzantes} integrantes,{' '}
            {lastVerifiedInfo.mayordomia} mayordomos, {lastVerifiedInfo.galeria || 0} fotos en galería).
          </span>
        </div>
      )}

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
          { id: 'invitaciones', label: 'Invitaciones (3)', icon: Ticket },
          { id: 'galeria', label: 'Galería (' + (form.galeria || []).length + ')', icon: Camera },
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

      {/* TAB 1: CAPAS WEB / CELULAR + ESCUDO + DATOS + MÚSICA */}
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
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    Intercambiar
                  </button>
                </div>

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
                      <PreviewImg
                        src={form.media[field.key]}
                        alt={field.label}
                        className="w-14 h-10 rounded-lg border border-yellow-400/35 shrink-0"
                      />
                      <input
                        type="text"
                        value={
                          (form.media[field.key] || '').startsWith('data:image/')
                            ? '[Imagen Web subida en Firebase]'
                            : form.media[field.key] || ''
                        }
                        onChange={(e) =>
                          updateForm({
                            ...form,
                            media: { ...form.media, [field.key]: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateForm({
                            ...form,
                            media: { ...form.media, [field.key]: normalizeImgurUrl(e.target.value) },
                          })
                        }
                        placeholder="https://i.imgur.com/..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                      />
                      <label className="p-2 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 cursor-pointer hover:bg-teal-500/30 shrink-0">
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
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    Intercambiar
                  </button>
                </div>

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
                      <PreviewImg
                        src={form.media[field.key]}
                        alt={field.label}
                        className="w-10 h-14 rounded-lg border border-teal-400/35 shrink-0"
                      />
                      <input
                        type="text"
                        value={
                          (form.media[field.key] || '').startsWith('data:image/')
                            ? '[Imagen Celular subida en Firebase]'
                            : form.media[field.key] || ''
                        }
                        onChange={(e) =>
                          updateForm({
                            ...form,
                            media: { ...form.media, [field.key]: e.target.value },
                          })
                        }
                        onBlur={(e) =>
                          updateForm({
                            ...form,
                            media: { ...form.media, [field.key]: normalizeImgurUrl(e.target.value) },
                          })
                        }
                        placeholder="https://i.imgur.com/..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-950 border border-teal-400/35 text-xs text-white"
                      />
                      <label className="p-2 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 cursor-pointer hover:bg-teal-500/30 shrink-0">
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

            <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-yellow-500/20">
              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2.5">
                <label className="flex items-center justify-between text-xs text-purple-100 cursor-pointer">
                  <span className="font-semibold text-yellow-200">Activar Capa Frente</span>
                  <input
                    type="checkbox"
                    checked={form.media.capaFrenteActiva !== false}
                    onChange={(e) =>
                      updateForm({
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
                      updateForm({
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
                    updateForm({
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
                    updateForm({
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
                    updateForm({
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
            {/* Escudo y Colores */}
            <div className="glass-morado rounded-2xl p-6 space-y-4">
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Escudo y Colores
              </h3>

              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-yellow-200">
                    Escudo / Logo de la Cuadrilla
                  </label>
                  {imgStatus.logoUrl === 'ok' && (
                    <span className="text-[10px] font-bold text-emerald-300">✔ Cargado</span>
                  )}
                  {imgStatus.logoUrl === 'error' && (
                    <span className="text-[10px] font-bold text-rose-300">✖ No carga (pega Imgur o sube desde PC)</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <PreviewImg
                    src={form.media.logoUrl}
                    alt="Escudo"
                    onStatus={(s) => setImgStatus((p) => ({ ...p, logoUrl: s }))}
                    className="w-16 h-16 rounded-xl border border-yellow-400/45 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={
                        (form.media.logoUrl || '').startsWith('data:image/')
                          ? '[Escudo subido y guardado en Firebase]'
                          : form.media.logoUrl || ''
                      }
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, logoUrl: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, logoUrl: normalizeImgurUrl(e.target.value) },
                        })
                      }
                      placeholder="https://i.imgur.com/tu-logo.png"
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold cursor-pointer hover:bg-teal-500/30">
                      <Upload className="w-3.5 h-3.5" />
                      Subir escudo desde PC (recomendado)
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload('logoUrl', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>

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
                            updateForm({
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
                Datos Institucionales y Seguridad
              </h3>
              <div>
                <label className="text-xs text-purple-200 block mb-1">Nombre de la Cuadrilla</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => updateForm({ ...form, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">Local Institucional</label>
                <input
                  type="text"
                  value={form.localInstitucional || ''}
                  onChange={(e) => updateForm({ ...form, localInstitucional: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-purple-200 block mb-1">Año</label>
                  <input
                    type="text"
                    value={form.anioFestividad}
                    onChange={(e) => updateForm({ ...form, anioFestividad: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={form.whatsapp}
                    onChange={(e) => updateForm({ ...form, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">Clave Admin</label>
                  <div className="relative">
                    <input
                      type={showConfigPass ? 'text' : 'password'}
                      value={form.adminPin || DEFAULT_SECURE_PIN}
                      onChange={(e) => updateForm({ ...form, adminPin: e.target.value })}
                      className="w-full px-3 py-2 pr-8 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfigPass(!showConfigPass)}
                      className="absolute right-2 top-2.5 text-purple-300 hover:text-yellow-300"
                    >
                      {showConfigPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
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
                    updateForm({
                      ...form,
                      media: { ...form.media, programaPdfUrl: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>

              <div className="pt-3 mt-2 border-t border-yellow-500/20 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Créditos y Contacto del Creador (Pie de página)
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">Creado por</label>
                    <input
                      type="text"
                      value={form.creador?.nombre || 'J. Vizcarra'}
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          creador: { ...(form.creador || {}), nombre: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/35 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">
                      WhatsApp Creador (con 51)
                    </label>
                    <input
                      type="text"
                      value={form.creador?.whatsapp || '51989631010'}
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          creador: {
                            ...(form.creador || {}),
                            whatsapp: e.target.value,
                            telefonoVisible: e.target.value,
                          },
                        })
                      }
                      placeholder="51989631010"
                      className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/35 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">
                    Mensaje corto comercial (Footer)
                  </label>
                  <input
                    type="text"
                    value={
                      form.creador?.cta ||
                      '¿Quieres una web así para tu cuadrilla? Contáctanos aquí'
                    }
                    onChange={(e) =>
                      updateForm({
                        ...form,
                        creador: { ...(form.creador || {}), cta: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/35 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Música de Adoración */}
          <div className="glass-morado rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <Music className="w-5 h-5 text-teal-300" />
                Música de Adoración y Pantalla de Precarga
              </h3>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Ruta del audio MP3 (por defecto <b>/audio/adoracion.mp3</b>) y frases ceremoniales de bienvenida.
              </p>
            </div>

            <div className="grid md:grid-cols-12 gap-3.5">
              <div className="md:col-span-5">
                <label className="text-xs text-purple-200 block mb-1">Ruta o URL del audio MP3</label>
                <input
                  type="text"
                  value={form.media.musicaUrl ?? '/audio/adoracion.mp3'}
                  onChange={(e) =>
                    updateForm({
                      ...form,
                      media: { ...form.media, musicaUrl: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
                />
              </div>

              <div className="md:col-span-5">
                <label className="text-xs text-purple-200 block mb-1">Título visible en el reproductor</label>
                <input
                  type="text"
                  value={form.media.musicaTitulo ?? 'Adoración al Niño Jesús "Rey Burguitos"'}
                  onChange={(e) =>
                    updateForm({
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
                  max="25"
                  value={form.media.introDuracionSeg ?? 9}
                  onChange={(e) =>
                    updateForm({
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
                  value={
                    form.media.introFrase1 ??
                    'Suenan las cadenas y el repique de la campanilla...'
                  }
                  onChange={(e) =>
                    updateForm({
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
                  value={
                    form.media.introFrase2 ??
                    'Con profunda fe, hoy adoramos a nuestro...'
                  }
                  onChange={(e) =>
                    updateForm({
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
                    updateForm({
                      ...form,
                      media: { ...form.media, introFrase3: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-teal-400/30 text-xs text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 3 MODELOS DE INVITACIÓN */}
      {tab === 'invitaciones' && (
        <div className="glass-morado rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              3 Modelos de Tarjeta de Invitación (Estado WhatsApp 1080 × 1920)
            </h3>
            <p className="text-xs text-purple-200/80 mt-0.5">
              Pega el enlace directo de Imgur (<code>https://i.imgur.com/....jpg</code> o <code>.png</code>) o sube cada diseño desde tu PC, y pulsa <b>Guardar en Nube</b>.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { num: 1, urlKey: 'invitacionBg1Url', nameKey: 'invitacionBg1Nombre', defName: 'Modelo 1 • Imperial' },
              { num: 2, urlKey: 'invitacionBg2Url', nameKey: 'invitacionBg2Nombre', defName: 'Modelo 2 • Gala Dorada' },
              { num: 3, urlKey: 'invitacionBg3Url', nameKey: 'invitacionBg3Nombre', defName: 'Modelo 3 • Devoción 2027' },
            ].map((slot) => {
              const currentUrl = form.media[slot.urlKey] || '';
              const isAlbum = isImgurAlbumUrl(currentUrl);
              return (
                <div
                  key={slot.num}
                  className="p-4 rounded-2xl bg-purple-950/75 border border-yellow-500/35 space-y-3 flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                      Tarjeta #{slot.num}
                    </span>
                    {imgStatus[slot.urlKey] === 'ok' ? (
                      <span className="text-[10px] font-bold text-emerald-300">✔ Cargada</span>
                    ) : imgStatus[slot.urlKey] === 'error' ? (
                      <span className="text-[10px] font-bold text-rose-300">✖ Error URL</span>
                    ) : (
                      <span className="text-[10px] font-mono text-yellow-200/80">9:16</span>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <PreviewImg
                      src={currentUrl}
                      alt={slot.defName}
                      onStatus={(s) => setImgStatus((p) => ({ ...p, [slot.urlKey]: s }))}
                      className="w-36 aspect-[9/16] rounded-xl border-2 border-yellow-400/45 shadow-lg"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-purple-200 block mb-1">
                      Nombre visible para el público
                    </label>
                    <input
                      type="text"
                      value={form.media[slot.nameKey] ?? slot.defName}
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, [slot.nameKey]: e.target.value },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-purple-200 block mb-1">
                      URL directa de la imagen (i.imgur.com)
                    </label>
                    <input
                      type="text"
                      value={
                        currentUrl.startsWith('data:image/')
                          ? '[Imagen Modelo ' + slot.num + ' guardada en Firebase]'
                          : currentUrl
                      }
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, [slot.urlKey]: e.target.value },
                        })
                      }
                      onBlur={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, [slot.urlKey]: normalizeImgurUrl(e.target.value) },
                        })
                      }
                      placeholder="https://i.imgur.com/ejemplo.jpg"
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    />
                    {isAlbum && (
                      <p className="text-[11px] text-rose-300 mt-1 leading-tight">
                        Ese es un enlace de álbum (<code>/a/</code>). En Imgur haz clic derecho en la foto → "Copiar dirección de imagen" (<code>i.imgur.com/...</code>).
                      </p>
                    )}
                  </div>

                  <label className="w-full py-2 px-3 rounded-xl bg-teal-500/20 border border-teal-400/45 text-teal-200 text-xs font-semibold cursor-pointer hover:bg-teal-500/30 flex items-center justify-center gap-1.5 mt-auto">
                    <Upload className="w-3.5 h-3.5" />
                    Subir Modelo {slot.num} desde PC
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(slot.urlKey, e.target.files?.[0])}
                    />
                  </label>
                </div>
              );
            })}
          </div>

          <div className="grid md:grid-cols-3 gap-4 pt-3 border-t border-yellow-500/20">
            <div>
              <label className="text-xs font-semibold text-yellow-200 block mb-1.5">
                Link web oficial que se envía por WhatsApp
              </label>
              <input
                type="text"
                value={form.media.invitacionWebUrl || 'https://cofradiaburgos.vercel.app'}
                onChange={(e) =>
                  updateForm({
                    ...form,
                    media: { ...form.media, invitacionWebUrl: e.target.value },
                  })
                }
                placeholder="https://cofradiaburgos.vercel.app"
                className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
              />
            </div>

            <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-purple-950/75 border border-yellow-500/25 text-xs text-purple-100 cursor-pointer">
              <span>
                <b className="text-yellow-200 block">Mostrar escudo automático</b>
                Desactívalo si tus 3 diseños ya traen el escudo dibujado.
              </span>
              <input
                type="checkbox"
                checked={form.media.invitacionMostrarEscudo === true}
                onChange={(e) =>
                  updateForm({
                    ...form,
                    media: { ...form.media, invitacionMostrarEscudo: e.target.checked },
                  })
                }
                className="accent-yellow-400 w-4 h-4 shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-purple-950/75 border border-yellow-500/25 text-xs text-purple-100 cursor-pointer">
              <span>
                <b className="text-yellow-200 block">Cajas oscuras tras el texto</b>
                Desactívalo si tus 3 diseños ya traen cinta y fondo oscuro.
              </span>
              <input
                type="checkbox"
                checked={form.media.invitacionMostrarCajas === true}
                onChange={(e) =>
                  updateForm({
                    ...form,
                    media: { ...form.media, invitacionMostrarCajas: e.target.checked },
                  })
                }
                className="accent-yellow-400 w-4 h-4 shrink-0"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 3: GALERÍA / CARRUSEL DE FOTOS (20+ FOTOS) */}
      {tab === 'galeria' && (
        <div className="glass-morado rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Camera className="w-5 h-5 text-teal-300" />
              Carrusel de Fotos en Inicio ({(form.galeria || []).length} fotos)
            </h3>
            <p className="text-xs text-purple-200/80 mt-0.5">
              Para 20 o más fotos usa enlaces directos de Imgur (<code>https://i.imgur.com/...</code>) para mantener la página rapidísima en celulares y computadora.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* Pegado masivo de 20+ enlaces de una sola vez */}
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

            {/* Agregar 1 foto con título */}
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

          {/* Lista ordenada de fotos del carrusel */}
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
      )}

      {/* TAB 4: GESTIÓN DE LA CUADRILLA (INCLUYE CARGADORAS) */}
      {tab === 'cuadrilla' && (
        <div className="glass-morado rounded-2xl p-6 space-y-5">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Integrantes de La Cuadrilla y Cargadoras ({form.danzantes.length})
          </h3>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Nombre completo del integrante o cargadora"
              value={nuevoDanzante.nombre}
              onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, nombre: e.target.value })}
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
            <select
              value={nuevoDanzante.rol}
              onChange={(e) =>
                setNuevoDanzante({
                  ...nuevoDanzante,
                  rol: e.target.value,
                  cuadrilla:
                    e.target.value === 'Cargadora'
                      ? 'Cargadoras del Niño'
                      : nuevoDanzante.cuadrilla === 'Cargadoras del Niño'
                      ? 'Fila A (Derecha)'
                      : nuevoDanzante.cuadrilla,
                })
              }
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            >
              {ROLES_CUADRILLA.map((r) => (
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
              type="button"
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
                  {ROLES_CUADRILLA.map((r) => (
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
                  type="button"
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

      {/* TAB 5: GESTIÓN DE MAYORDOMÍA */}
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
              type="button"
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
                  type="button"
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

      {/* TAB 6: GESTIÓN DE PROGRAMA POR DÍA */}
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
                  type="button"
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
              type="button"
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
                  type="button"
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

console.log('\n✅ Parche 18 aplicado: Logo e Invitaciones reparados + Cargadoras en Cuadrilla + Carrusel de Fotos (20+).');
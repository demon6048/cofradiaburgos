import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-16-seguridad-' + new Date().toISOString().replace(/[:.]/g, '-')
);

const NEW_ADMIN_PASS = '@burgos2027@';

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

// 1. Actualizar adminPin en src/config/cuadrillaConfig.js (sin tocar Programa 2027, Mayordomía ni Cuadrilla)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');
  if (/adminPin:\s*'[^']*',/.test(configContent)) {
    configContent = configContent.replace(
      /adminPin:\s*'[^']*',/,
      `adminPin: '${NEW_ADMIN_PASS}',`
    );
    fs.writeFileSync(configPath, configContent, 'utf8');
    console.log('✔ Contraseña actualizada en: src/config/cuadrillaConfig.js');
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
const DEFAULT_SECURE_PIN = '${NEW_ADMIN_PASS}';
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

  // Migración forzosa de la contraseña antigua "2027" a la nueva clave segura
  const rawPin = partial.adminPin;
  const securePin = !rawPin || rawPin === '2027' ? DEFAULT_SECURE_PIN : rawPin;

  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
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

// Lectura directa desde el SERVIDOR de Firebase (nunca caché vieja) para el Panel de Control
export async function fetchCuadrillaFromServer() {
  if (!IS_FIREBASE_READY) {
    return {
      ok: false,
      error: 'Firebase no está configurado en este proyecto.',
    };
  }

  try {
    const portalRef = doc(db, 'portales', PORTAL_ID);
    const snap = await getDocFromServer(portalRef);

    if (!snap.exists()) {
      const initial = mergeWithDefaults({ dataRevision: 1 });
      return {
        ok: true,
        existsOnServer: false,
        revision: 0,
        data: initial,
      };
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
        error:
          'Permiso denegado en Firestore. Revisa en Firebase Console que las Reglas no hayan vencido.',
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

        // PROTECCIÓN CRÍTICA: si viene de caché y no existe, JAMÁS sobrescribir con defaults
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
            message:
              'Sincronizado con Firebase (Rev. #' + (resolved.dataRevision || 1) + ')',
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

// Guardado BLINDADO: revisa versión en servidor, guarda y verifica con relectura real del servidor
export async function saveCuadrillaDataCloud(data, options = {}) {
  const { expectedRevision = null, forceOverwrite = false } = options;

  if (!IS_FIREBASE_READY) {
    return {
      ok: false,
      error: 'Firebase no está configurado. No se guardó en la nube.',
    };
  }

  try {
    const portalRef = doc(db, 'portales', PORTAL_ID);

    // 1. CANDADO ANTI-SOBRESCRITURA: consultar versión actual directo al servidor antes de escribir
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
          '). Pulsa "Sincronizar desde Nube" para cargar lo último y no borrar su trabajo.',
      };
    }

    // 2. Guardar imágenes base64 en documentos propios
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

    // 3. Escribir documento principal con nuevo número de revisión
    const nextRevision = serverRevision + 1;
    const savedAtIso = new Date().toISOString();
    const safePin =
      !data.adminPin || data.adminPin === '2027' ? DEFAULT_SECURE_PIN : data.adminPin;

    const payload = {
      ...data,
      adminPin: safePin,
      media: cleanMedia,
      dataRevision: nextRevision,
      lastSavedIso: savedAtIso,
      updatedAt: serverTimestamp(),
    };

    await setDoc(portalRef, payload, { merge: true });

    // 4. VERIFICACIÓN REAL CONTRA EL SERVIDOR (garantiza que quedó grabado en la base de datos)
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

  'src/App.jsx': `
import React, { useEffect, useRef, useState } from 'react';
import {
  loadCuadrillaData,
  subscribeCuadrillaCloud,
  saveCuadrillaDataCloud,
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
    message: 'Conectando al servidor Firebase...',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inicio');

  // Audio persistente de Adoración (una sola reproducción, sin loop)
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

  const handleSave = async (nextData, options = {}) => {
    const res = await saveCuadrillaDataCloud(nextData, options);
    if (res && res.ok) {
      setData({
        ...nextData,
        dataRevision: res.revision,
      });
    }
    return res;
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
          />
        );
      default:
        return <InicioView data={data} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <audio
        ref={audioRef}
        src={musicaSrc}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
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
} from 'lucide-react';
import { FIREBASE_CONFIG, PORTAL_ID } from '../config/firebaseConfig';
import { fetchCuadrillaFromServer } from '../services/storageService';

const PRESET_WEB_FONDO = 'https://i.imgur.com/s7kHJWr.png';
const PRESET_WEB_FRENTE = 'https://i.imgur.com/J8lblxj.png';
const PRESET_MOVIL_FONDO = 'https://i.imgur.com/zjDAPys.png';
const PRESET_MOVIL_FRENTE = 'https://i.imgur.com/n1x3onb.png';
const DEFAULT_SECURE_PIN = '${NEW_ADMIN_PASS}';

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

  // Avisar si alguien intenta cerrar el navegador con cambios sin guardar en Firebase
  useEffect(() => {
    if (!auth || !hasUnsavedChanges) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [auth, hasUnsavedChanges]);

  // Detectar si otra computadora guardó una revisión nueva mientras este panel está abierto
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

  // Al iniciar sesión, lee directamente el SERVIDOR de Firebase (candado anti-sobrescritura)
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
        'Pulsa "Sincronizar desde Nube" antes de guardar para proteger los datos actuales.',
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
    });
    notify(
      '✔ VERIFICADO EN SERVIDOR FIREBASE (Rev. #' +
        newRev +
        ' • ' +
        res.savedAt +
        ' • ' +
        res.danzantesCount +
        ' danzantes guardados).',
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
      a.download =
        'respaldo-' + (form.id || PORTAL_ID) + '-rev' + loadedRevision + '.json';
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
      rol: 'Pampa',
      cuadrilla: 'Fila A (Derecha)',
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

        {/* Botonera superior SIN botón Restaurar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSincronizarDesdeServidor}
            disabled={saving}
            className="px-3.5 py-2.5 rounded-xl border border-teal-400/45 text-teal-200 text-xs uppercase flex items-center gap-1.5 hover:bg-teal-500/15 disabled:opacity-50"
            title="Descargar últimos datos directamente del servidor Firebase"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (saving ? 'animate-spin' : '')} />
            Sincronizar Nube
          </button>

          <button
            type="button"
            onClick={exportarRespaldoJson}
            className="px-3.5 py-2.5 rounded-xl border border-purple-400/40 text-purple-100 text-xs uppercase flex items-center gap-1.5 hover:border-yellow-400/60 hover:text-yellow-200"
            title="Descargar copia de seguridad JSON a tu computadora"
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

      {/* Aviso de cambios pendientes sin guardar */}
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

      {/* Aviso del candado anti-sobrescritura si otra PC guardó primero */}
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

      {/* Sello de verificación real del servidor */}
      {lastVerifiedInfo && !hasUnsavedChanges && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 text-xs flex flex-wrap items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>
            <b>Escritura confirmada en el servidor de Firebase</b> — Rev. #{lastVerifiedInfo.revision}{' '}
            a las {lastVerifiedInfo.savedAt} ({lastVerifiedInfo.danzantes} danzantes,{' '}
            {lastVerifiedInfo.mayordomia} mayordomos). Tus datos ya están seguros en la nube.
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

      {/* TAB 1: CAPAS SEPARADAS WEB Y CELULAR + IDENTIDAD + MÚSICA */}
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
                          updateForm({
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
                          updateForm({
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
            {/* Escudo y paleta */}
            <div className="glass-morado rounded-2xl p-6 space-y-4">
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Escudo y Colores
              </h3>

              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25 space-y-2">
                <label className="text-xs font-semibold text-yellow-200 block">
                  Escudo / Logo de la Cuadrilla
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={form.media.logoUrl}
                    alt="Escudo"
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
                        (form.media.logoUrl || '').startsWith('data:image/')
                          ? '[Escudo subido y optimizado en Firebase]'
                          : form.media.logoUrl || ''
                      }
                      onChange={(e) =>
                        updateForm({
                          ...form,
                          media: { ...form.media, logoUrl: e.target.value },
                        })
                      }
                      placeholder="Pega una URL o sube desde tu PC"
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold cursor-pointer hover:bg-teal-500/30">
                      <Upload className="w-3.5 h-3.5" />
                      Subir escudo desde PC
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

            {/* Datos institucionales + Clave protegida + Creador */}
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

          {/* Música de Adoración y Pantalla de Precarga */}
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
              Sube o pega el enlace Imgur de cada diseño. Los visitantes podrán escoger entre estos 3 modelos al crear su invitación.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { num: 1, urlKey: 'invitacionBg1Url', nameKey: 'invitacionBg1Nombre', defName: 'Modelo 1 • Imperial' },
              { num: 2, urlKey: 'invitacionBg2Url', nameKey: 'invitacionBg2Nombre', defName: 'Modelo 2 • Gala Dorada' },
              { num: 3, urlKey: 'invitacionBg3Url', nameKey: 'invitacionBg3Nombre', defName: 'Modelo 3 • Devoción 2027' },
            ].map((slot) => (
              <div
                key={slot.num}
                className="p-4 rounded-2xl bg-purple-950/75 border border-yellow-500/35 space-y-3 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    Tarjeta #{slot.num}
                  </span>
                  <span className="text-[10px] font-mono text-yellow-200/80">9:16 (1080×1920)</span>
                </div>

                <div className="flex justify-center">
                  <div className="w-36 aspect-[9/16] rounded-xl overflow-hidden border-2 border-yellow-400/45 bg-[#160424] shadow-lg">
                    {form.media[slot.urlKey] && (
                      <img
                        src={form.media[slot.urlKey]}
                        alt={slot.defName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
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
                    URL de la imagen (Imgur o web)
                  </label>
                  <input
                    type="text"
                    value={
                      (form.media[slot.urlKey] || '').startsWith('data:image/')
                        ? '[Imagen Modelo ' + slot.num + ' guardada en Firebase]'
                        : form.media[slot.urlKey] || ''
                    }
                    onChange={(e) =>
                      updateForm({
                        ...form,
                        media: { ...form.media, [slot.urlKey]: e.target.value },
                      })
                    }
                    placeholder="https://i.imgur.com/..."
                    className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                  />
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
            ))}
          </div>

          <div className="pt-3 border-t border-yellow-500/20">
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
              className="w-full max-w-md px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-xs text-white"
            />
          </div>
        </div>
      )}

      {/* TAB 3: GESTIÓN DE DANZANTES */}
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

      {/* TAB 4: GESTIÓN DE MAYORDOMÍA */}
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

      {/* TAB 5: GESTIÓN DE PROGRAMA POR DÍA */}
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

console.log('\n✅ Parche 16 aplicado: Clave @burgos2027@, botón Restaurar eliminado, candado anti-sobrescritura y verificación real contra el servidor Firebase.');
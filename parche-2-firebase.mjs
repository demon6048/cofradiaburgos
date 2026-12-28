import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-2-firebase-' + new Date().toISOString().replace(/[:.]/g, '-')
);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeFileSafe(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  ensureDir(path.dirname(fullPath));

  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(BACKUP_DIR, relPath);
    ensureDir(path.dirname(backupPath));
    fs.copyFileSync(fullPath, backupPath);
  }

  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log('✔ Actualizado:', relPath);
}

const files = {
  'src/config/firebaseConfig.js': `
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDtqqnJiDNdjSPaxKXmq-oABZllDQoJDBg',
  authDomain: 'cuadrillaburgos.firebaseapp.com',
  projectId: 'cuadrillaburgos',
  storageBucket: 'cuadrillaburgos.firebasestorage.app',
  messagingSenderId: '520265970301',
  appId: '1:520265970301:web:5ee0fbe16e60a7a93db714',
};

// Cambia este ID cuando clones el proyecto para otra cuadrilla usando la misma BD
export const PORTAL_ID = 'senor-de-burgos';

export const IS_FIREBASE_READY = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId
);

const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
export const db = getFirestore(app);
`,

  'src/services/storageService.js': `
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v2';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
const MEDIA_KEYS = ['logoUrl', 'heroBgUrl', 'pageBgUrl', 'invitacionBgUrl'];

function mergeWithDefaults(partial = {}) {
  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
    media: { ...DEFAULT_CUADRILLA_CONFIG.media, ...(partial.media || {}) },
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
          // Si es la primera vez, sube automáticamente la base 2027 a Firestore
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

    // Guardar imágenes base64 en documentos propios para no superar 1 MB en Firestore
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
      {data.media.pageBgUrl && (
        <div
          className="fixed inset-0 -z-10 bg-cover bg-center bg-fixed pointer-events-none transition-opacity duration-500"
          style={{
            backgroundImage: 'url(' + data.media.pageBgUrl + ')',
            opacity: data.media.pageBgOpacity ?? 0.22,
          }}
        />
      )}
      <div
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top, var(--color-primary) 0%, var(--color-primary-dark) 68%)',
        }}
      />

      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1">{renderView()}</main>

      <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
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
} from 'lucide-react';
import { FIREBASE_CONFIG, PORTAL_ID } from '../config/firebaseConfig';

function compressImageFile(file, maxWidth = 1200, quality = 0.74, keepAlpha = false) {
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

        // WebP preserva transparencia con peso muy bajo para Firestore Spark
        const mime = keepAlpha ? 'image/webp' : 'image/jpeg';
        let result = canvas.toDataURL(mime, quality);
        if (result.length > 850000) {
          result = canvas.toDataURL(mime, 0.55);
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

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    try {
      const isLogo = field === 'logoUrl';
      const dataUrl = await compressImageFile(
        file,
        isLogo ? 550 : 1200,
        isLogo ? 0.85 : 0.72,
        isLogo
      );
      setForm((prev) => ({
        ...prev,
        media: { ...prev.media, [field]: dataUrl },
      }));
      notify('Foto optimizada para Firebase. Presiona "Guardar en Nube" para publicarla.');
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
          { id: 'fondos', label: 'Identidad y Fondos', icon: ImageIcon },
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

      {/* TAB 1: IDENTIDAD, FONDOS DE PANTALLA Y COLORES */}
      {tab === 'fondos' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-morado rounded-2xl p-6 space-y-4">
              <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Fondos de Pantalla e Imágenes Editables
              </h3>

              {[
                { key: 'pageBgUrl', label: 'Foto de Fondo de Pantalla General (todo el portal)' },
                { key: 'heroBgUrl', label: 'Foto de Portada Principal (Inicio / Hero)' },
                { key: 'logoUrl', label: 'Escudo / Logo de la Cuadrilla' },
                { key: 'invitacionBgUrl', label: 'Fondo Editable para Invitaciones' },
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
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.2';
                      }}
                      className="w-14 h-14 rounded-lg object-cover border border-yellow-400/40 bg-purple-900 shrink-0"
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

              <div className="p-3.5 rounded-xl bg-purple-950/75 border border-yellow-500/25">
                <div className="flex items-center justify-between text-xs text-purple-200 mb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-yellow-200">
                    <Sliders className="w-3.5 h-3.5" />
                    Visibilidad del Fondo de Pantalla General
                  </span>
                  <span className="font-mono text-teal-300">
                    {Math.round((form.media.pageBgOpacity ?? 0.22) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.6"
                  step="0.02"
                  value={form.media.pageBgOpacity ?? 0.22}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      media: { ...form.media, pageBgOpacity: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full accent-yellow-400"
                />
              </div>
            </div>

            <div className="space-y-6">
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

              <div className="glass-morado rounded-2xl p-6 space-y-4">
                <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Paleta de Colores (Editable por Cuadrilla)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'primary', label: 'Principal' },
                    { key: 'primaryDark', label: 'Fondo Oscuro' },
                    { key: 'gold', label: 'Dorado' },
                    { key: 'accent', label: 'Acento' },
                  ].map((c) => (
                    <div
                      key={c.key}
                      className="p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
                    >
                      <label className="text-xs text-purple-200 block mb-1.5">{c.label}</label>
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
                          className="h-8 w-11 rounded cursor-pointer bg-transparent"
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
          </div>
        </div>
      )}

      {/* TAB 2: GESTIÓN DE DANZANTES (LA CUADRILLA) */}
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

console.log('\n✅ Parche 2 aplicado: Firebase Firestore conectado al proyecto cuadrillaburgos.');
console.log('👉 Verifica tus Reglas de Firestore en Firebase Console y ejecuta: npm run dev');
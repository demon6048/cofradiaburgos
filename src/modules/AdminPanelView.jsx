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
  let url = trimmed.replace(/^http:\/\//i, 'https://');
  const single = url.match(
    /^https:\/\/(?:www\.|m\.)?imgur\.com\/([a-zA-Z0-9]{5,12})(?:\/?|\?.*)?$/i
  );
  if (single && single[1]) {
    url = 'https://i.imgur.com/' + single[1] + '.png';
  }
  return url;
}

function isImgurAlbumUrl(raw) {
  return /imgur\.com\/(?:a|gallery)\//i.test((raw || '').trim());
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
      .split(/[\r\n]+/)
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
                  placeholder={'https://i.imgur.com/foto1.jpg\nhttps://i.imgur.com/foto2.jpg\nhttps://i.imgur.com/foto3.jpg'}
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

import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v6';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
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

  // Reemplazar automáticamente si quedó guardado el número de prueba anterior
  if (!mergedCreador.whatsapp || mergedCreador.whatsapp === '51900000000') {
    mergedCreador.whatsapp = '51989631010';
    mergedCreador.telefonoVisible = '+51 989 631 010';
  }

  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
    creador: mergedCreador,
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

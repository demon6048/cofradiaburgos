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

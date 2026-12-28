import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-8-3-modelos-' + new Date().toISOString().replace(/[:.]/g, '-')
);

const MOBILE_FONDO = 'https://i.imgur.com/zjDAPys.png';
const MOBILE_FRENTE = 'https://i.imgur.com/n1x3onb.png';
const DESKTOP_FONDO = 'https://i.imgur.com/s7kHJWr.png';
const DESKTOP_FRENTE = 'https://i.imgur.com/J8lblxj.png';
const EXTRA_FONDO = 'https://i.imgur.com/1fUPaz9.png';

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

// 1. Actualizar solo el bloque media en cuadrillaConfig.js (sin tocar Programa 2027, Mayordomía ni Cuadrilla)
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
    capaFrenteModo: 'bajo-header',
    particulasDoradas: true,
    // 3 Modelos de Tarjeta de Invitación (1080 x 1920 px)
    invitacionBg1Nombre: 'Modelo 1 • Imperial',
    invitacionBg1Url: '${MOBILE_FONDO}',
    invitacionBg2Nombre: 'Modelo 2 • Gala Dorada',
    invitacionBg2Url: '${EXTRA_FONDO}',
    invitacionBg3Nombre: 'Modelo 3 • Devoción 2027',
    invitacionBg3Url: '${DESKTOP_FONDO}',
    invitacionMostrarEscudo: true,
    invitacionMostrarCajas: true,
    invitacionWebUrl: 'https://cofradiaburgos.vercel.app',
    // Compatibilidad
    heroBgUrl: '${DESKTOP_FONDO}',
    invitacionBgUrl: '${MOBILE_FONDO}',
    programaPdfUrl: '',
  },`;

  if (/media:\s*\{[\s\S]*?\},/.test(configContent)) {
    configContent = configContent.replace(/media:\s*\{[\s\S]*?\},/, newMediaBlock);
    fs.writeFileSync(configPath, configContent, 'utf8');
    console.log('✔ Actualizado bloque media (3 modelos) en: src/config/cuadrillaConfig.js');
  } else {
    console.warn('⚠ No se encontró el bloque media en src/config/cuadrillaConfig.js');
  }
}

const files = {
  'src/services/storageService.js': `
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v5';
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

  // Migración suave hacia los 3 modelos de invitación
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

  'src/canvas/InvitacionCanvas.jsx': `
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Sparkles,
  Shuffle,
  MessageCircle,
  Grid,
  Share2,
  Upload,
  Link2,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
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

function wrapLines(ctx, text, maxWidth, maxLines = 6) {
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
  let startY = boxY + (boxH - totalHeight) / 2 + lineHeight * 0.78;
  lines.forEach((ln) => {
    ctx.fillText(ln, centerX, startY, maxWidth);
    startY += lineHeight;
  });
}

function drawGuideOverlay(ctx) {
  const { width: W, height: H, zones } = INVITACION_LAYOUT;
  ctx.save();

  ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
  ctx.fillRect(0, zones.safeTop.y, W, zones.safeTop.h);
  ctx.fillRect(0, zones.safeBottom.y, W, zones.safeBottom.h);

  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(0, zones.safeTop.h);
  ctx.lineTo(W, zones.safeTop.h);
  ctx.moveTo(0, zones.safeBottom.y);
  ctx.lineTo(W, zones.safeBottom.y);
  ctx.stroke();

  ctx.fillStyle = '#fecdd3';
  ctx.font = 'bold 22px Montserrat, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zones.safeTop.label, W / 2, 78);
  ctx.fillText(zones.safeBottom.label, W / 2, zones.safeBottom.y + 84);

  const drawBox = (z, strokeColor, fillColor) => {
    ctx.fillStyle = fillColor;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);

    ctx.setLineDash([]);
    ctx.fillStyle = strokeColor;
    ctx.font = 'bold 19px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(z.label + ' [' + z.w + '×' + z.h + ']', z.x + 12, z.y + 26);
  };

  drawBox(zones.arte, '#2dd4bf', 'rgba(45, 212, 191, 0.10)');
  drawBox(zones.titulo, '#facc15', 'rgba(250, 204, 21, 0.10)');
  drawBox(zones.invitado, '#38bdf8', 'rgba(56, 189, 248, 0.12)');
  drawBox(zones.mensaje, '#f472b6', 'rgba(244, 114, 182, 0.10)');
  drawBox(zones.pasaje, '#a78bfa', 'rgba(167, 139, 250, 0.12)');
  drawBox(zones.pie, '#4ade80', 'rgba(74, 222, 128, 0.10)');

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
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
        url:
          data.media?.invitacionBg1Url ||
          data.media?.invitacionBgUrl ||
          data.media?.pageBgMobileUrl ||
          '',
      },
      {
        id: 2,
        nombre: data.media?.invitacionBg2Nombre || 'Modelo 2 • Gala Dorada',
        url:
          data.media?.invitacionBg2Url ||
          data.media?.pageBgDesktopUrl ||
          data.media?.pageBgMobileUrl ||
          '',
      },
      {
        id: 3,
        nombre: data.media?.invitacionBg3Nombre || 'Modelo 3 • Devoción 2027',
        url:
          data.media?.invitacionBg3Url ||
          data.media?.pageBgMobileUrl ||
          data.media?.pageBgDesktopUrl ||
          '',
      },
    ],
    [data.media]
  );

  const [modeloIdx, setModeloIdx] = useState(0);
  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [msgIdx, setMsgIdx] = useState(() => pickRandomIndex(MENSAJES_INVITACION.length));
  const [pasajeIdx, setPasajeIdx] = useState(() => pickRandomIndex(PASAJES_FE.length));
  const [mensaje, setMensaje] = useState(() => MENSAJES_INVITACION[msgIdx]);
  const [pasaje, setPasaje] = useState(() => PASAJES_FE[pasajeIdx]);
  const [fechaTexto, setFechaTexto] = useState(
    '05 AL 09 DE ENERO ' + data.anioFestividad + ' • ' + (data.ciudad || 'Huánuco - Perú')
  );
  const [webUrl, setWebUrl] = useState(() => getDefaultWebUrl(data.media?.invitacionWebUrl));

  // Opciones visuales sincronizadas con el Panel Admin (y ajustables en vivo)
  const [usarFondoImagen, setUsarFondoImagen] = useState(true);
  const [fondoTemporal, setFondoTemporal] = useState('');
  const [mostrarEscudo, setMostrarEscudo] = useState(
    () => data.media?.invitacionMostrarEscudo !== false
  );
  const [mostrarCajas, setMostrarCajas] = useState(
    () => data.media?.invitacionMostrarCajas !== false
  );
  const [mostrarGuia, setMostrarGuia] = useState(false);
  const [verCalibracion, setVerCalibracion] = useState(false);
  const [waPreviewIdx, setWaPreviewIdx] = useState(() =>
    pickRandomIndex(PLANTILLAS_WHATSAPP.length)
  );
  const [copiado, setCopiado] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (data.media?.invitacionWebUrl) {
      setWebUrl(data.media.invitacionWebUrl);
    }
    setMostrarEscudo(data.media?.invitacionMostrarEscudo !== false);
    setMostrarCajas(data.media?.invitacionMostrarCajas !== false);
  }, [
    data.media?.invitacionWebUrl,
    data.media?.invitacionMostrarEscudo,
    data.media?.invitacionMostrarCajas,
  ]);

  const modeloActual = modelos[modeloIdx] || modelos[0];
  const fondoActivo = fondoTemporal || modeloActual.url;

  const displayHost = useMemo(() => {
    return (webUrl || '').replace(/^https?:\\/\\//i, '').replace(/\\/$/, '');
  }, [webUrl]);

  const mensajeWhatsappActual = useMemo(() => {
    const fn = PLANTILLAS_WHATSAPP[waPreviewIdx] || PLANTILLAS_WHATSAPP[0];
    return fn({
      anio: data.anioFestividad || '2027',
      cuadrilla: data.nombre || 'Asociación Folklórica Señor de Burgos',
      invitado: invitado || 'Familia y Amigos',
      mensaje,
      pasajeTexto: pasaje.texto,
      pasajeRef: pasaje.ref,
      fecha: fechaTexto,
      local: data.localInstitucional || 'Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
      webUrl: webUrl || getDefaultWebUrl(data.media?.invitacionWebUrl),
    });
  }, [data, invitado, mensaje, pasaje, fechaTexto, webUrl, waPreviewIdx]);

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
    setUsarFondoImagen(true);
  };

  const handleProbarFondoLocal = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFondoTemporal(reader.result);
      setUsarFondoImagen(true);
      setAviso(
        'Vista previa cargada. Si calza bien, súbela en Panel de Control → pestaña "Invitaciones (3)" para guardarla en Firebase.'
      );
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { width: W, height: H, zones } = INVITACION_LAYOUT;

    const loadImg = (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    Promise.all([
      mostrarEscudo ? loadImg(data.media.logoUrl) : Promise.resolve(null),
      usarFondoImagen ? loadImg(fondoActivo) : Promise.resolve(null),
    ]).then(([logoImg, bgImg]) => {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, data.theme.primaryDark || '#160424');
      grad.addColorStop(0.5, data.theme.primary || '#3b0764');
      grad.addColorStop(1, data.theme.primaryDark || '#160424');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const nw = bgImg.width * scale;
        const nh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - nw) / 2, (H - nh) / 2, nw, nh);

        const shade = ctx.createLinearGradient(0, 620, 0, H);
        shade.addColorStop(0, 'rgba(18, 3, 32, 0.16)');
        shade.addColorStop(0.35, 'rgba(20, 4, 36, 0.5)');
        shade.addColorStop(1, 'rgba(14, 2, 26, 0.78)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 620, W, H - 620);
      }

      ctx.strokeStyle = 'rgba(229, 185, 76, 0.65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // ZONA 1: Escudo (opcional)
      if (logoImg && mostrarEscudo) {
        const maxSize = 440;
        const ratio = Math.min(maxSize / logoImg.width, maxSize / logoImg.height);
        const dw = logoImg.width * ratio;
        const dh = logoImg.height * ratio;
        ctx.save();
        ctx.shadowColor = 'rgba(229, 185, 76, 0.45)';
        ctx.shadowBlur = 28;
        ctx.drawImage(
          logoImg,
          (W - dw) / 2,
          zones.arte.y + (zones.arte.h - dh) / 2,
          dw,
          dh
        );
        ctx.restore();
      }

      ctx.textAlign = 'center';

      // ZONA 2: Título institucional
      ctx.fillStyle = data.theme.accent || '#00bfa5';
      ctx.font = 'bold 28px Montserrat, sans-serif';
      ctx.fillText(
        'INVITACIÓN OFICIAL • FESTIVIDAD ' + (data.anioFestividad || '2027'),
        W / 2,
        zones.titulo.y + 44
      );

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 46px Cinzel, Georgia, serif';
      drawCenteredWrappedText(
        ctx,
        (data.nombre || '').toUpperCase(),
        W / 2,
        zones.titulo.y + 54,
        112,
        zones.titulo.w,
        52,
        2
      );

      // ZONA 3: Invitado
      if (mostrarCajas) {
        ctx.save();
        drawRoundedRect(ctx, zones.invitado.x, zones.invitado.y, zones.invitado.w, zones.invitado.h, 24);
        ctx.fillStyle = 'rgba(22, 4, 38, 0.66)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 185, 76, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#e9d5ff';
      ctx.font = '600 26px Montserrat, sans-serif';
      ctx.fillText('Con especial devoción para:', W / 2, zones.invitado.y + 52);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Cinzel, Georgia, serif';
      ctx.fillText(
        invitado || 'Familia y Amigos Devotos',
        W / 2,
        zones.invitado.y + 124,
        zones.invitado.w - 60
      );

      // ZONA 4: Mensaje de invitación
      if (mostrarCajas) {
        ctx.save();
        drawRoundedRect(ctx, zones.mensaje.x, zones.mensaje.y, zones.mensaje.w, zones.mensaje.h, 24);
        ctx.fillStyle = 'rgba(28, 6, 48, 0.58)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 185, 76, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#f8f5ff';
      ctx.font = '500 32px Montserrat, sans-serif';
      drawCenteredWrappedText(
        ctx,
        mensaje,
        W / 2,
        zones.mensaje.y + 14,
        zones.mensaje.h - 28,
        zones.mensaje.w - 64,
        44,
        5
      );

      // ZONA 5: Pasaje bíblico / reflexión de fe
      if (mostrarCajas) {
        ctx.save();
        drawRoundedRect(ctx, zones.pasaje.x, zones.pasaje.y, zones.pasaje.w, zones.pasaje.h, 22);
        ctx.fillStyle = 'rgba(17, 3, 30, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 191, 165, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = '#fef3c7';
      ctx.font = 'italic 27px Georgia, serif';
      drawCenteredWrappedText(
        ctx,
        '“' + pasaje.texto + '”',
        W / 2,
        zones.pasaje.y + 14,
        zones.pasaje.h - 62,
        zones.pasaje.w - 68,
        36,
        3
      );

      ctx.fillStyle = data.theme.accent || '#00bfa5';
      ctx.font = 'bold 22px Montserrat, sans-serif';
      ctx.fillText('— ' + pasaje.ref + ' —', W / 2, zones.pasaje.y + zones.pasaje.h - 24);

      // ZONA 6: Fechas, local y enlace público
      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 31px Cinzel, Georgia, serif';
      ctx.fillText(fechaTexto, W / 2, zones.pie.y + 42, zones.pie.w - 20);

      ctx.fillStyle = '#e9d5ff';
      ctx.font = '500 22px Montserrat, sans-serif';
      ctx.fillText(
        data.localInstitucional || 'Jr. Huallayco N° 866 • Huánuco - Perú',
        W / 2,
        zones.pie.y + 84,
        zones.pie.w - 30
      );

      const pillW = 740;
      const pillH = 58;
      const pillX = (W - pillW) / 2;
      const pillY = zones.pie.y + 112;
      ctx.save();
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 29);
      const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
      pillGrad.addColorStop(0, '#f3d078');
      pillGrad.addColorStop(1, '#c9922c');
      ctx.fillStyle = pillGrad;
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#1c052b';
      ctx.font = 'bold 24px Montserrat, sans-serif';
      ctx.fillText(
        'Crea tu invitación en: ' + (displayHost || 'cofradiaburgos.vercel.app'),
        W / 2,
        pillY + 38,
        pillW - 40
      );

      if (mostrarGuia) {
        drawGuideOverlay(ctx);
      }
    });
  }, [
    data,
    invitado,
    mensaje,
    pasaje,
    fechaTexto,
    displayHost,
    usarFondoImagen,
    fondoActivo,
    mostrarEscudo,
    mostrarCajas,
    mostrarGuia,
  ]);

  const descargarTarjeta = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      link.download =
        'invitacion-modelo-' + (modeloIdx + 1) + '-' + (data.id || 'burgos') + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setAviso(
        'No se pudo exportar por restricción CORS de la imagen externa. Usa Imgur o sube la imagen desde tu PC en el Panel de Control.'
      );
    }
  };

  const descargarPlantillaGuia = () => {
    const temp = document.createElement('canvas');
    temp.width = INVITACION_LAYOUT.width;
    temp.height = INVITACION_LAYOUT.height;
    const ctx = temp.getContext('2d');
    ctx.fillStyle = '#160424';
    ctx.fillRect(0, 0, temp.width, temp.height);
    drawGuideOverlay(ctx);

    const link = document.createElement('a');
    link.download = 'guia-medidas-invitacion-1080x1920.png';
    link.href = temp.toDataURL('image/png');
    link.click();
  };

  const abrirWhatsapp = () => {
    const nextWa = pickRandomIndex(PLANTILLAS_WHATSAPP.length, waPreviewIdx);
    const fn = PLANTILLAS_WHATSAPP[nextWa] || PLANTILLAS_WHATSAPP[0];
    setWaPreviewIdx(nextWa);

    const texto = fn({
      anio: data.anioFestividad || '2027',
      cuadrilla: data.nombre || 'Asociación Folklórica Señor de Burgos',
      invitado: invitado || 'Familia y Amigos',
      mensaje,
      pasajeTexto: pasaje.texto,
      pasajeRef: pasaje.ref,
      fecha: fechaTexto,
      local: data.localInstitucional || 'Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
      webUrl: webUrl || getDefaultWebUrl(data.media?.invitacionWebUrl),
    });

    window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
  };

  const compartirNativoMovil = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) {
      descargarTarjeta();
      setAviso('Se descargó la tarjeta en tu equipo. Ahora compártela en tu Estado de WhatsApp.');
      return;
    }

    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const file = new File([blob], 'invitacion-burgos-2027.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Invitación Oficial ' + data.anioFestividad,
          text: mensajeWhatsappActual,
          files: [file],
        });
      } else {
        await navigator.share({
          title: 'Invitación Oficial ' + data.anioFestividad,
          text: mensajeWhatsappActual,
          url: webUrl,
        });
      }
    } catch {
      // Cancelado por el usuario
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

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* COLUMNA IZQUIERDA: SELECTOR DE 3 MODELOS + PERSONALIZACIÓN */}
        <div className="lg:col-span-6 space-y-5">
          {/* SELECTOR DE 3 MODELOS DE TARJETA */}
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

          {/* FORMULARIO DE PERSONALIZACIÓN */}
          <div className="glass-morado rounded-2xl p-6 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold block mb-1.5">
                2. Nombre del Invitado o Familia
              </label>
              <input
                type="text"
                value={invitado}
                onChange={(e) => setInvitado(e.target.value)}
                placeholder="Ej. Familia Pérez Rodríguez"
                className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold">
                  3. Mensaje de Invitación (05 al 09 de enero)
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
                  4. Pasaje Bíblico / Reflexión de Fe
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
                className="mt-2 w-full px-3 py-1.5 rounded-lg bg-purple-950/80 border border-teal-400/25 text-xs text-teal-200 focus:outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold block mb-1.5">
                  Fechas y Ciudad
                </label>
                <input
                  type="text"
                  value={fechaTexto}
                  onChange={(e) => setFechaTexto(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-xs text-white focus:outline-none focus:border-yellow-400"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold flex items-center gap-1 mb-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  Link de la Página Web
                </label>
                <input
                  type="text"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-xs text-white focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>

            {/* BOTONES DE DESCARGA Y WHATSAPP */}
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={descargarTarjeta}
                className="btn-dorado py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar Tarjeta 9:16
              </button>

              <button
                type="button"
                onClick={abrirWhatsapp}
                className="py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar por WhatsApp
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={compartirNativoMovil}
                className="py-2.5 px-4 rounded-xl border border-teal-400/50 bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Share2 className="w-4 h-4" />
                Compartir Imagen + Link (Móvil)
              </button>

              <button
                type="button"
                onClick={copiarMensajeWhatsapp}
                className="py-2.5 px-4 rounded-xl border border-yellow-500/40 bg-purple-950/75 hover:bg-purple-900/75 text-yellow-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                {copiado ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copiado ? 'Texto copiado' : 'Copiar texto WhatsApp'}
              </button>
            </div>
          </div>

          {/* HERRAMIENTAS DE DISEÑO Y CALIBRACIÓN (PLEGABLE) */}
          <div className="glass-morado rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setVerCalibracion(!verCalibracion)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-purple-950/40 transition"
            >
              <span className="font-festiva text-xs sm:text-sm font-bold text-yellow-300 flex items-center gap-2">
                <Grid className="w-4 h-4 text-teal-300" />
                Herramientas de Diseño y Guía de Medidas (1080 × 1920)
              </span>
              {verCalibracion ? (
                <ChevronUp className="w-4 h-4 text-yellow-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-yellow-300" />
              )}
            </button>

            {verCalibracion && (
              <div className="px-5 pb-5 pt-1 space-y-3.5 border-t border-yellow-500/20">
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-purple-100 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-purple-950/60 border border-purple-500/25">
                    <input
                      type="checkbox"
                      checked={mostrarGuia}
                      onChange={(e) => setMostrarGuia(e.target.checked)}
                      className="accent-teal-400 w-4 h-4"
                    />
                    <span>Ver cajas de medidas (Guía)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-purple-950/60 border border-purple-500/25">
                    <input
                      type="checkbox"
                      checked={mostrarEscudo}
                      onChange={(e) => setMostrarEscudo(e.target.checked)}
                      className="accent-yellow-400 w-4 h-4"
                    />
                    <span>Mostrar escudo en Zona 1</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-purple-950/60 border border-purple-500/25">
                    <input
                      type="checkbox"
                      checked={mostrarCajas}
                      onChange={(e) => setMostrarCajas(e.target.checked)}
                      className="accent-yellow-400 w-4 h-4"
                    />
                    <span>Cajas oscuras detrás del texto</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-purple-950/60 border border-purple-500/25">
                    <input
                      type="checkbox"
                      checked={usarFondoImagen}
                      onChange={(e) => setUsarFondoImagen(e.target.checked)}
                      className="accent-yellow-400 w-4 h-4"
                    />
                    <span>Usar fondo de imagen</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={descargarPlantillaGuia}
                    className="px-3.5 py-2 rounded-xl bg-teal-500/20 border border-teal-400/45 text-teal-200 text-xs font-semibold hover:bg-teal-500/30 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar Guía PNG
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400/15 border border-yellow-400/45 text-yellow-200 text-xs font-semibold cursor-pointer hover:bg-yellow-400/25">
                    <Upload className="w-3.5 h-3.5" />
                    Probar diseño 1080×1920 desde PC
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

        {/* COLUMNA DERECHA: VISTA PREVIA 9:16 ESTADO DE WHATSAPP */}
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
            Listo para colgar entero en tu <b>Estado de WhatsApp</b> o enviarlo por chat con el enlace del portal.
          </p>
        </div>
      </div>
    </section>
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
  Monitor,
  Smartphone,
  ArrowUpDown,
  Ticket,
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
                        setForm({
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

      {/* TAB 2: 3 MODELOS DE INVITACIÓN (1080 × 1920 PX) */}
      {tab === 'invitaciones' && (
        <div className="glass-morado rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              3 Modelos de Tarjeta de Invitación (Estado WhatsApp 1080 × 1920)
            </h3>
            <p className="text-xs text-purple-200/80 mt-0.5">
              Sube o pega el enlace Imgur de cada diseño. Los visitantes podrán escoger libremente entre estos 3 modelos al crear su invitación.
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
                      setForm({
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
                      setForm({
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

          {/* Ajustes por defecto para las invitaciones */}
          <div className="grid md:grid-cols-3 gap-4 pt-3 border-t border-yellow-500/20">
            <div>
              <label className="text-xs font-semibold text-yellow-200 block mb-1.5">
                Link web oficial impreso en las tarjetas
              </label>
              <input
                type="text"
                value={form.media.invitacionWebUrl || 'https://cofradiaburgos.vercel.app'}
                onChange={(e) =>
                  setForm({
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
                Desactívalo si tus 3 fondos ya traen su propio escudo/arte arriba.
              </span>
              <input
                type="checkbox"
                checked={form.media.invitacionMostrarEscudo !== false}
                onChange={(e) =>
                  setForm({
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
                Mejora la legibilidad del invitado, mensaje y pasaje de fe.
              </span>
              <input
                type="checkbox"
                checked={form.media.invitacionMostrarCajas !== false}
                onChange={(e) =>
                  setForm({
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

console.log('\n✅ Parche 8 aplicado: 3 Modelos de Invitación seleccionables + pestaña "Invitaciones (3)" en Panel Admin.');
console.log('👉 Recarga http://localhost:5173 y abre el Panel de Control o "CREAR INVITACIÓN".');
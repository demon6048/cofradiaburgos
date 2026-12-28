import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-11-whatsapp-footer-' + new Date().toISOString().replace(/[:.]/g, '-')
);

// 👉 Cambia aquí tu número real antes de ejecutar el parche (o edítalo luego en el Panel Admin)
const CREADOR_NOMBRE = 'J. Vizcarra';
const CREADOR_WHATSAPP = '51900000000'; // Formato internacional sin '+' (ej: 51987654321)
const CREADOR_TELEFONO_VISIBLE = '+51 900 000 000';
const CREADOR_CTA = '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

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

// 1. Inyectar bloque "creador" en src/config/cuadrillaConfig.js (sin tocar Programa 2027 ni Mayordomía)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');
  const creadorBlock = `creador: {
    nombre: '${CREADOR_NOMBRE}',
    whatsapp: '${CREADOR_WHATSAPP}',
    telefonoVisible: '${CREADOR_TELEFONO_VISIBLE}',
    cta: '${CREADOR_CTA}',
  },`;

  if (/creador:\s*\{[\s\S]*?\},/.test(configContent)) {
    configContent = configContent.replace(/creador:\s*\{[\s\S]*?\},/, creadorBlock);
  } else {
    configContent = configContent.replace(/media:\s*\{/, creadorBlock + '\n\n  media: {');
  }
  fs.writeFileSync(configPath, configContent, 'utf8');
  console.log('✔ Actualizado bloque creador en: src/config/cuadrillaConfig.js');
}

// 2. Agregar edición del teléfono del creador en src/modules/AdminPanelView.jsx
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');

  if (!adminCode.includes('form.creador?.whatsapp')) {
    const anchor = `                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}`;

    const creadorFields = `                  className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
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
                      value={form.creador?.nombre || '${CREADOR_NOMBRE}'}
                      onChange={(e) =>
                        setForm({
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
                      value={form.creador?.whatsapp || '${CREADOR_WHATSAPP}'}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          creador: {
                            ...(form.creador || {}),
                            whatsapp: e.target.value,
                            telefonoVisible: e.target.value,
                          },
                        })
                      }
                      placeholder="51987654321"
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
                    value={form.creador?.cta || '${CREADOR_CTA}'}
                    onChange={(e) =>
                      setForm({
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
        </div>
      )}`;

    if (adminCode.includes(anchor)) {
      adminCode = adminCode.replace(anchor, creadorFields);
      fs.writeFileSync(adminPath, adminCode, 'utf8');
      console.log('✔ Agregado bloque Creador en: src/modules/AdminPanelView.jsx');
    } else {
      console.warn('⚠ No se encontró el ancla en AdminPanelView.jsx (puedes editar el número en cuadrillaConfig.js).');
    }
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
    creador: { ...(DEFAULT_CUADRILLA_CONFIG.creador || {}), ...(partial.creador || {}) },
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
  const [telefonoDestino, setTelefonoDestino] = useState('');
  const [msgIdx, setMsgIdx] = useState(() => pickRandomIndex(MENSAJES_INVITACION.length));
  const [pasajeIdx, setPasajeIdx] = useState(() => pickRandomIndex(PASAJES_FE.length));
  const [mensaje, setMensaje] = useState(() => MENSAJES_INVITACION[msgIdx]);
  const [pasaje, setPasaje] = useState(() => PASAJES_FE[pasajeIdx]);

  const [fondoTemporal, setFondoTemporal] = useState('');
  const [mostrarGuia, setMostrarGuia] = useState(false);
  const [verCalibracion, setVerCalibracion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  const [waPreviewIdx, setWaPreviewIdx] = useState(() =>
    pickRandomIndex(PLANTILLAS_WHATSAPP.length)
  );
  const [copiado, setCopiado] = useState(false);
  const [aviso, setAviso] = useState('');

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
      invitado: invitado || 'Familia y Amigos',
      mensaje,
      pasajeTexto: pasaje.texto,
      pasajeRef: pasaje.ref,
      local: data.localInstitucional || 'Jr. Huallayco N° 866 (frente al Mercado Nuevo)',
      webUrl: webUrlOficial,
    });
  }, [data, invitado, mensaje, pasaje, webUrlOficial, waPreviewIdx]);

  // URL nativa de WhatsApp (funciona en Android, iOS, PC y navegadores sin bloqueo de popups)
  const whatsappHref = useMemo(() => {
    const phone = formatPeruPhone(telefonoDestino);
    const encoded = encodeURIComponent(mensajeWhatsappActual);
    if (phone) {
      return 'https://api.whatsapp.com/send?phone=' + phone + '&text=' + encoded;
    }
    return 'https://api.whatsapp.com/send?text=' + encoded;
  }, [telefonoDestino, mensajeWhatsappActual]);

  const rotarPlantillaWhatsapp = () => {
    setTimeout(() => {
      setWaPreviewIdx((prev) => pickRandomIndex(PLANTILLAS_WHATSAPP.length, prev));
    }, 400);
  };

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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { width: W, height: H, zones } = INVITACION_LAYOUT;

    const drawAll = (bgImg) => {
      ctx.fillStyle = data.theme.primaryDark || '#160424';
      ctx.fillRect(0, 0, W, H);

      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const nw = bgImg.width * scale;
        const nh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - nw) / 2, (H - nh) / 2, nw, nh);
      }

      ctx.textAlign = 'center';

      // 1A. "Con especial devoción para:" ARRIBA DE LA CINTA en caligrafía Great Vibes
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

      // 1B. NOMBRE AL CENTRO EXACTO DE LA CINTA MORADA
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

      // 2. MENSAJE DE INVITACIÓN en serif virreinal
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

      // 3. MENSAJE BÍBLICO / FE en cursiva virreinal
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

    if (!fondoActivo) {
      drawAll(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => drawAll(img);
    img.onerror = () => drawAll(null);
    img.src = fondoActivo;
  }, [data, invitado, mensaje, pasaje, fondoActivo, mostrarGuia, fontsLoaded]);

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

  const compartirNativoMovil = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) {
      descargarTarjeta();
      setAviso('Se descargó la tarjeta en tu equipo. Ahora súbela a tu Estado de WhatsApp.');
      return;
    }

    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) {
        descargarTarjeta();
        return;
      }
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
          url: webUrlOficial,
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
                          src={m.url}
                          alt={m.nombre}
                          crossOrigin="anonymous"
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

          {/* FORMULARIO: NOMBRE, MENSAJE, PASAJE Y WHATSAPP */}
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
                  3. Mensaje de Invitación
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

            {/* Número opcional para enviar directo a un contacto */}
            <div>
              <label className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5" />
                Celular WhatsApp destino (opcional — déjalo vacío para elegir contacto)
              </label>
              <input
                type="tel"
                value={telefonoDestino}
                onChange={(e) => setTelefonoDestino(e.target.value)}
                placeholder="Ej. 987654321"
                className="w-full px-3.5 py-2 rounded-xl bg-purple-950/90 border border-emerald-500/35 text-sm text-white placeholder-purple-300/50 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* BOTONES PRINCIPALES (WhatsApp como enlace nativo <a> infalible) */}
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={descargarTarjeta}
                className="btn-dorado py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar Tarjeta 9:16
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={rotarPlantillaWhatsapp}
                className="py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center gap-2 transition no-underline"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar por WhatsApp
              </a>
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

          {/* HERRAMIENTAS DE PRUEBA Y CALIBRACIÓN */}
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

        {/* VISTA PREVIA 9:16 */}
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
            Listo para publicar entero en tu <b>Estado de WhatsApp</b> o enviarlo por chat con el enlace del portal.
          </p>
        </div>
      </div>
    </section>
  );
}
`,

  'src/modules/CatalogoView.jsx': `
import React from 'react';
import { ShoppingBag, MessageCircle } from 'lucide-react';

export default function CatalogoView({ data }) {
  const cleanPhone = (data.whatsapp || '').replace(/\\D/g, '');

  const buildWhatsappHref = (prod) => {
    const msg = encodeURIComponent(
      'Hola, deseo consultar por "' + prod.nombre + '" (' + prod.precio + ') de ' + data.nombre + '.'
    );
    if (cleanPhone) {
      return 'https://api.whatsapp.com/send?phone=' + cleanPhone + '&text=' + msg;
    }
    return 'https://api.whatsapp.com/send?text=' + msg;
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Tienda Institucional</p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Catálogo Oficial
      </h2>

      <div className="grid md:grid-cols-3 gap-6">
        {(data.catalogo || []).map((prod) => (
          <div key={prod.id} className="glass-morado rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold">
                {prod.categoria}
              </span>
              <h3 className="font-festiva text-lg font-bold text-yellow-200 mt-1">{prod.nombre}</h3>
              <p className="text-sm text-purple-200/80 mt-2">{prod.descripcion}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-yellow-500/20 flex items-center justify-between">
              <span className="font-festiva text-xl font-bold text-yellow-300">{prod.precio}</span>
              <a
                href={buildWhatsappHref(prod)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dorado px-4 py-2 rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 no-underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Pedir
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
`,

  'src/ui/Footer.jsx': `
import React from 'react';
import { ShieldCheck, Sparkles, MessageCircle, Phone, Code2 } from 'lucide-react';

function formatPhoneDisplay(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 11 && digits.startsWith('51')) {
    return '+51 ' + digits.slice(2, 5) + ' ' + digits.slice(5, 8) + ' ' + digits.slice(8);
  }
  if (digits.length === 9) {
    return '+51 ' + digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
  }
  return raw || '+51 900 000 000';
}

function buildCreatorWaPhone(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) return '51' + digits;
  return digits;
}

export default function Footer({ data, onOpenAdmin }) {
  const creadorNombre = data.creador?.nombre || 'J. Vizcarra';
  const creadorRaw = data.creador?.whatsapp || '51900000000';
  const creadorWaPhone = buildCreatorWaPhone(creadorRaw);
  const creadorDisplay = formatPhoneDisplay(data.creador?.telefonoVisible || creadorRaw);
  const creadorCta =
    data.creador?.cta || '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

  const mensajeCotizacion = encodeURIComponent(
    'Hola ' +
      creadorNombre +
      ', vi la página web de ' +
      (data.nombre || 'la cuadrilla') +
      ' y me gustaría cotizar una web para mi cuadrilla de Negritos de Huánuco.'
  );

  const creadorWaHref = creadorWaPhone
    ? 'https://api.whatsapp.com/send?phone=' + creadorWaPhone + '&text=' + mensajeCotizacion
    : 'https://api.whatsapp.com/send?text=' + mensajeCotizacion;

  return (
    <footer className="mt-16 border-t border-yellow-500/25 bg-[#11031c]/95 backdrop-blur-md pb-20 md:pb-12">
      <div className="borde-arcoiris-dorado opacity-75" />

      {/* Bloque institucional de la cuadrilla */}
      <div className="max-w-7xl mx-auto px-4 pt-9 pb-7 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <img
            src={data.media.logoUrl}
            alt="Escudo"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-14 w-14 object-contain"
          />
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

      {/* Franja de Créditos y Contacto Comercial del Creador */}
      <div className="border-t border-yellow-500/20 bg-[#0b0114]/90">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-yellow-300 flex items-center justify-center sm:justify-start gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-teal-300" />
              Creado por <span className="font-festiva tracking-wide">{creadorNombre}</span>
            </p>
            <p className="text-[11px] sm:text-xs text-purple-200/80">
              {creadorCta}
            </p>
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
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 11 aplicado: Botón WhatsApp reparado (enlace nativo) + Footer "Creado por J. Vizcarra" con contacto.');
console.log('👉 Recarga http://localhost:5173 y actualiza tu número en Panel de Control -> Guardar en Nube.');
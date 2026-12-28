import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-7-invitaciones-' + new Date().toISOString().replace(/[:.]/g, '-')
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

const files = {
  'src/config/invitacionPresets.js': `
// Medidas fijas oficiales para Estado de WhatsApp (1080 x 1920 px - 9:16)
export const INVITACION_LAYOUT = {
  width: 1080,
  height: 1920,
  zones: {
    safeTop: { y: 0, h: 140, label: 'MARGEN SUPERIOR WHATSAPP (0 - 140px)' },
    arte: { x: 120, y: 140, w: 840, h: 520, label: 'ZONA 1: ARTE / NIÑO JESÚS / ESCUDO (140 - 660px)' },
    titulo: { x: 90, y: 685, w: 900, h: 170, label: 'ZONA 2: TÍTULO INSTITUCIONAL (685 - 855px)' },
    invitado: { x: 100, y: 885, w: 880, h: 170, label: 'ZONA 3: NOMBRE DEL INVITADO (885 - 1055px)' },
    mensaje: { x: 100, y: 1085, w: 880, h: 240, label: 'ZONA 4: MENSAJE DE INVITACIÓN (1085 - 1325px)' },
    pasaje: { x: 110, y: 1355, w: 860, h: 190, label: 'ZONA 5: PASAJE DE FE (1355 - 1545px)' },
    pie: { x: 90, y: 1575, w: 900, h: 190, label: 'ZONA 6: FECHAS, LOCAL Y LINK WEB (1575 - 1765px)' },
    safeBottom: { y: 1765, h: 155, label: 'MARGEN INFERIOR WHATSAPP (1765 - 1920px)' },
  },
};

export const MENSAJES_INVITACION = [
  'Te invitamos de corazón a acompañarnos del 05 al 09 de enero de 2027 para celebrar juntos nuestra fe, danza y devoción al Niño Jesús "Rey Burguitos".',
  'Con inmensa alegría te abrimos las puertas de nuestra tradición huanuqueña. Acompáñanos del 05 al 09 de enero de 2027 en cada adoración y pasacalle.',
  'El compás del cotón y la campanilla anuncia nuestra gran fiesta. Ven con tu familia del 05 al 09 de enero de 2027 a venerar al Niño Jesús "Rey Burguitos".',
  'La fe se vive mejor en familia y entre amigos. Te esperamos del 05 al 09 de enero de 2027 para compartir cinco días de tradición y hermandad.',
  'Será un honor contar con tu presencia del 05 al 09 de enero de 2027. Acompaña a nuestra cuadrilla en misas, adoraciones y nuestra gran despedida.',
  'La tradición de los Negritos de Huánuco nos reúne una vez más. Ven del 05 al 09 de enero de 2027 a rendir homenaje con todo el corazón.',
  'Cada paso de baile es una oración de gratitud. Te invitamos a celebrar junto a nosotros del 05 al 09 de enero de 2027 nuestra Festividad Patronal.',
  'Ven a sentir la elegancia de nuestra danza y la bendición del Rey Burguitos. ¡Te esperamos del 05 al 09 de enero de 2027 en Huánuco!',
];

// Reflexiones originales inspiradas en pasajes bíblicos sobre fe, danza, alegría y hermandad
export const PASAJES_FE = [
  {
    ref: 'Inspirado en Salmos 150:4',
    texto: 'Alabemos al Señor con danza, música y un corazón agradecido en cada paso de nuestra vida.',
  },
  {
    ref: 'Inspirado en Lucas 2:10-14',
    texto: 'La llegada del Niño Jesús ilumina los hogares con paz y regala una alegría inmensa a todo el pueblo.',
  },
  {
    ref: 'Inspirado en Salmos 100:2',
    texto: 'Sirvamos a Dios con gozo sincero y acerquémonos a su altar entre cantos de fe y gratitud.',
  },
  {
    ref: 'Inspirado en Mateo 18:20',
    texto: 'Donde nos reunimos con devoción en su nombre, la presencia del Señor nos acompaña y bendice.',
  },
  {
    ref: 'Inspirado en Filipenses 4:4',
    texto: 'Mantengamos siempre vivo el gozo en el Señor, compartiendo esperanza y hermandad con todos.',
  },
  {
    ref: 'Inspirado en Colosenses 3:17',
    texto: 'Que cada danza, oración y encuentro familiar sea ofrecido con amor y agradecimiento a Dios.',
  },
  {
    ref: 'Inspirado en Salmos 149:3',
    texto: 'Celebremos su santo nombre con bailes tradicionales y melodías nacidas desde el alma.',
  },
  {
    ref: 'Inspirado en Salmos 133:1',
    texto: 'Qué bendición tan grande es compartir unidos como hermanos en armonía, fe y tradición.',
  },
];

export const PLANTILLAS_WHATSAPP = [
  (ctx) =>
    '✨ *INVITACIÓN OFICIAL ' + ctx.anio + '* ✨\\n' +
    '*' + ctx.cuadrilla + '*\\n\\n' +
    'Estimado(a) *' + ctx.invitado + '*:\\n' +
    ctx.mensaje + '\\n\\n' +
    '📖 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\\n\\n' +
    '🗓️ *Fechas:* ' + ctx.fecha + '\\n' +
    '📍 *Local:* ' + ctx.local + '\\n\\n' +
    '🌐 Mira el Programa Oficial y crea tu propia invitación aquí:\\n' +
    ctx.webUrl,

  (ctx) =>
    '🎺👑 *¡VIVE LA FESTIVIDAD ' + ctx.anio + ' CON NOSOTROS!* 👑🎺\\n\\n' +
    'Hola *' + ctx.invitado + '*, ' + ctx.mensaje + '\\n\\n' +
    '🙏 _"' + ctx.pasajeTexto + '"_ — ' + ctx.pasajeRef + '\\n\\n' +
    '📅 *Del 05 al 09 de enero ' + ctx.anio + '* | ' + ctx.cuadrilla + '\\n' +
    '📲 Ingresa al portal oficial para ver horarios y personalizar tu tarjeta:\\n' +
    ctx.webUrl,

  (ctx) =>
    '💜💛 *' + ctx.cuadrilla + '* 💛💜\\n' +
    'Con mucho cariño para *' + ctx.invitado + '*:\\n\\n' +
    ctx.mensaje + '\\n\\n' +
    '✨ _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\\n\\n' +
    '📍 Punto de encuentro: ' + ctx.local + '\\n' +
    '🔗 Entra a nuestra web, revisa los recorridos y arma tu invitación para tus Estados:\\n' +
    ctx.webUrl,

  (ctx) =>
    '🕊️ *EN HONOR AL NIÑO JESÚS "REY BURGUITOS"* 🕊️\\n\\n' +
    'Para *' + ctx.invitado + '*:\\n' +
    ctx.mensaje + '\\n\\n' +
    '🌟 _"' + ctx.pasajeTexto + '"_ (' + ctx.pasajeRef + ')\\n\\n' +
    '📆 *' + ctx.fecha + '*\\n' +
    '👉 Crea y comparte tu invitación oficial desde nuestro portal:\\n' +
    ctx.webUrl,
];

export function pickRandomIndex(length, excludeIdx = -1) {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === excludeIdx) {
    next = (next + 1) % length;
  }
  return next;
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
} from 'lucide-react';
import {
  INVITACION_LAYOUT,
  MENSAJES_INVITACION,
  PASAJES_FE,
  PLANTILLAS_WHATSAPP,
  pickRandomIndex,
} from '../config/invitacionPresets';

function getDefaultWebUrl() {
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
        const rest = words.slice(i).join(' ');
        line = rest;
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

  // Zonas de margen WhatsApp (arriba y abajo)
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

  // Cajas de medidas exactas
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

  // Línea central vertical de simetría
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

  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [msgIdx, setMsgIdx] = useState(() => pickRandomIndex(MENSAJES_INVITACION.length));
  const [pasajeIdx, setPasajeIdx] = useState(() => pickRandomIndex(PASAJES_FE.length));
  const [mensaje, setMensaje] = useState(() => MENSAJES_INVITACION[msgIdx]);
  const [pasaje, setPasaje] = useState(() => PASAJES_FE[pasajeIdx]);
  const [fechaTexto, setFechaTexto] = useState(
    '05 AL 09 DE ENERO ' + data.anioFestividad + ' • ' + (data.ciudad || 'Huánuco - Perú')
  );
  const [webUrl, setWebUrl] = useState(() => getDefaultWebUrl());

  // Opciones visuales y calibración para tu propio diseño de fondo 1080x1920
  const [usarFondoImagen, setUsarFondoImagen] = useState(true);
  const [fondoTemporal, setFondoTemporal] = useState('');
  const [mostrarEscudo, setMostrarEscudo] = useState(true);
  const [mostrarCajas, setMostrarCajas] = useState(true);
  const [mostrarGuia, setMostrarGuia] = useState(false);
  const [waPreviewIdx, setWaPreviewIdx] = useState(() =>
    pickRandomIndex(PLANTILLAS_WHATSAPP.length)
  );
  const [copiado, setCopiado] = useState(false);
  const [aviso, setAviso] = useState('');

  const fondoActivo =
    fondoTemporal ||
    data.media.invitacionBgUrl ||
    data.media.pageBgMobileUrl ||
    data.media.pageBgDesktopUrl;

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
      webUrl: webUrl || getDefaultWebUrl(),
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

  const handleProbarFondoLocal = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFondoTemporal(reader.result);
      setUsarFondoImagen(true);
      setAviso('Vista previa cargada. Si calza bien, súbela luego en el Panel de Control para guardarla en Firebase.');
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
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    Promise.all([
      mostrarEscudo ? loadImg(data.media.logoUrl) : Promise.resolve(null),
      usarFondoImagen ? loadImg(fondoActivo) : Promise.resolve(null),
    ]).then(([logoImg, bgImg]) => {
      // 1. Base degradada morado imperial
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, data.theme.primaryDark || '#160424');
      grad.addColorStop(0.5, data.theme.primary || '#3b0764');
      grad.addColorStop(1, data.theme.primaryDark || '#160424');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 2. Fondo editable 1080x1920
      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const nw = bgImg.width * scale;
        const nh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - nw) / 2, (H - nh) / 2, nw, nh);

        // Velo suave en la parte media-baja para asegurar lectura nítida sobre cualquier arte
        const shade = ctx.createLinearGradient(0, 620, 0, H);
        shade.addColorStop(0, 'rgba(18, 3, 32, 0.18)');
        shade.addColorStop(0.35, 'rgba(20, 4, 36, 0.52)');
        shade.addColorStop(1, 'rgba(14, 2, 26, 0.78)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 620, W, H - 620);
      }

      // Marco fino dorado decorativo (solo si NO se está viendo solo fondo personalizado o para dar acabado)
      ctx.strokeStyle = 'rgba(229, 185, 76, 0.65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // ZONA 1: Escudo centrado dentro de 140 - 660px (opcional)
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

      // ZONA 2: Título institucional (685 - 855px)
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

      // ZONA 3: Caja de Invitado (885 - 1055px)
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

      // ZONA 4: Caja de Mensaje (1085 - 1325px)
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

      // ZONA 5: Pasaje Bíblico / Reflexión de Fe (1355 - 1545px)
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

      // ZONA 6: Fechas, Local y Link de la Web para publicidad (1575 - 1765px)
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

      // Pastilla dorada con el enlace del portal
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

      // Si está activo el Modo Guía, dibujar las medidas encima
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
      link.download = 'invitacion-estado-whatsapp-' + (data.id || 'burgos') + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setAviso('No se pudo exportar por restricción CORS de la imagen externa. Usa Imgur o sube la imagen desde tu PC.');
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
    // Rota al siguiente formato aleatorio para que cada envío sea distinto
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
      webUrl: webUrl || getDefaultWebUrl(),
    });

    window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
  };

  const compartirNativoMovil = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) {
      descargarTarjeta();
      setAviso('Tu navegador descargó la imagen. Ahora compártela en tu Estado de WhatsApp.');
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
            <Sparkles className="w-3.5 h-3.5 text-yellow-300"/>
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
          <Shuffle className="w-4 h-4"/>
          Generar combinación aleatoria
        </button>
      </div>

      {aviso && (
        <div className="mb-6 p-3.5 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-100 text-xs sm:text-sm">
          {aviso}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* PANEL DE EDICIÓN Y CONTROLES */}
        <div className="lg:col-span-6 space-y-5">
          <div className="glass-morado rounded-2xl p-6 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-yellow-300 font-semibold block mb-1.5">
                Nombre del Invitado o Familia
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
                  Mensaje de Invitación (05 al 09 de enero)
                </label>
                <button
                  type="button"
                  onClick={mezclarMensaje}
                  className="text-[11px] text-teal-300 hover:text-teal-200 flex items-center gap-1 font-semibold"
                >
                  <Shuffle className="w-3 h-3"/>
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
                  Pasaje Bíblico / Reflexión de Fe
                </label>
                <button
                  type="button"
                  onClick={mezclarPasaje}
                  className="text-[11px] text-yellow-300 hover:text-yellow-200 flex items-center gap-1 font-semibold"
                >
                  <Shuffle className="w-3 h-3"/>
                  Otro pasaje
                </button>
              </div>
              <textarea
                rows={2}
                value={pasaje.texto}
                onChange={(e) => setPasaje({ ...pasaje, texto: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-purple-950/90 border border-teal-400/35 text-xs sm:text-sm text-white focus:outline-none focus:border-teal-300"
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
                  <Link2 className="w-3.5 h-3.5"/>
                  Link de tu Página Web
                </label>
                <input
                  type="text"
                  value={webUrl}
                  onChange={(e) => setWebUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-xs text-white focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>

            {/* Botones principales de descarga y WhatsApp */}
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={descargarTarjeta}
                className="btn-dorado py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4"/>
                Descargar Imagen 9:16
              </button>

              <button
                type="button"
                onClick={abrirWhatsapp}
                className="py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4"/>
                Enviar por WhatsApp
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={compartirNativoMovil}
                className="py-2.5 px-4 rounded-xl border border-teal-400/50 bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Share2 className="w-4 h-4"/>
                Compartir Imagen + Link (Móvil)
              </button>

              <button
                type="button"
                onClick={copiarMensajeWhatsapp}
                className="py-2.5 px-4 rounded-xl border border-yellow-500/40 bg-purple-950/75 hover:bg-purple-900/75 text-yellow-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                {copiado ? <Check className="w-4 h-4 text-emerald-300"/> : <Copy className="w-4 h-4"/>}
                {copiado ? 'Texto copiado' : 'Copiar texto WhatsApp'}
              </button>
            </div>
          </div>

          {/* HERRAMIENTAS DE DISEÑO Y CALIBRACIÓN DE FONDO */}
          <div className="glass-morado rounded-2xl p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-festiva text-sm font-bold text-yellow-300 flex items-center gap-2">
                <Grid className="w-4 h-4 text-teal-300"/>
                Calibración para tu Fondo Personalizado (1080 × 1920)
              </h3>
              <button
                type="button"
                onClick={descargarPlantillaGuia}
                className="px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/45 text-teal-200 text-[11px] font-semibold hover:bg-teal-500/30 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5"/>
                Descargar Guía PNG
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-purple-100">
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

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400/15 border border-yellow-400/45 text-yellow-200 text-xs font-semibold cursor-pointer hover:bg-yellow-400/25">
                <Upload className="w-3.5 h-3.5"/>
                Probar mi fondo 1080×1920 desde PC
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
                  Quitar vista previa local
                </button>
              )}
            </div>
          </div>
        </div>

        {/* VISTA PREVIA 9:16 ESTADO DE WHATSAPP */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="glass-morado p-3 sm:p-4 rounded-[2rem] w-full max-w-[360px] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between px-2 pb-2 text-[10px] uppercase tracking-widest text-purple-200/80">
              <span>Vista Estado WhatsApp</span>
              <span className="text-teal-300 font-mono">1080 × 1920 px</span>
            </div>
            <canvas
              ref={canvasRef}
              width={INVITACION_LAYOUT.width}
              height={INVITACION_LAYOUT.height}
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
          </div>
          <p className="text-[11px] text-purple-200/80 text-center mt-3 max-w-sm">
            Activa <b>"Ver cajas de medidas"</b> o descarga la <b>Guía PNG</b> para diseñar tu propio fondo en Photoshop/Canva con calce exacto.
          </p>
        </div>
      </div>
    </section>
  );
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 7 aplicado: Módulo de Invitaciones 9:16 (Estado WhatsApp) + Pasajes de fe + Guía de medidas.');
console.log('👉 Recarga http://localhost:5173 y abre "CREAR INVITACIÓN".');
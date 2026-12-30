import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-17-fix-invitaciones-' + new Date().toISOString().replace(/[:.]/g, '-')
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

// 1. Dejar por defecto limpio (sin escudo ni cajas extra) en cuadrillaConfig.js
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let cfg = fs.readFileSync(configPath, 'utf8');
  cfg = cfg.replace(/invitacionMostrarEscudo:\s*true,/g, 'invitacionMostrarEscudo: false,');
  cfg = cfg.replace(/invitacionMostrarCajas:\s*true,/g, 'invitacionMostrarCajas: false,');
  fs.writeFileSync(configPath, cfg, 'utf8');
  console.log('✔ Ajustados valores base de invitación en: src/config/cuadrillaConfig.js');
}

const files = {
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
  // Convertir enlace de página Imgur (imgur.com/abc1234) a enlace directo (i.imgur.com/abc1234.png)
  const imgurSingle = url.match(/^https:\\/\\/(?:www\\.|m\\.)?imgur\\.com\\/([a-zA-Z0-9]+)(?:\\/?|\\?.*)?$/i);
  if (imgurSingle && imgurSingle[1]) {
    url = 'https://i.imgur.com/' + imgurSingle[1] + '.png';
  }
  return url;
}

// Carga inteligente de imagen para Canvas: evita choque de caché CORS con Chrome/Edge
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

  // 1. Imágenes locales o base64: carga directa y limpia
  if (src.startsWith('data:') || src.startsWith('/')) {
    try {
      const img = await loadTag(src, false);
      return { img, tainted: false, cleanup: () => {} };
    } catch {
      return { img: null, tainted: false, cleanup: () => {} };
    }
  }

  // 2. Fetch CORS con cache:'no-store' -> Blob local (nunca choca con la caché de <img>)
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
    // Continúa al siguiente método
  }

  // 3. Intento directo con crossOrigin + parámetro anticaché
  try {
    const sep = src.includes('?') ? '&' : '?';
    const img = await loadTag(src + sep + 'cb=' + Date.now(), true);
    return { img, tainted: false, cleanup: () => {} };
  } catch {
    // Continúa al respaldo visual
  }

  // 4. Respaldo visual sin CORS (garantiza que la imagen SIEMPRE se vea en pantalla)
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

  // Configuración controlada desde el Panel de Control (apagadas por defecto para artes completos)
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

      // Escudo opcional (solo si se activó en Panel de Control)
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

      // Cajas oscuras opcionales (solo si se activó en Panel de Control)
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
        'El servidor de esa imagen bloquea la descarga directa (CORS). Usa un enlace directo de i.imgur.com o sube el modelo desde tu PC en el Panel de Control.'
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
          'El enlace de esa imagen bloquea la exportación (CORS). Usa un enlace directo i.imgur.com/...png o sube la imagen desde tu PC en el Panel de Control.'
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
          No se pudo cargar la imagen del <b>{modeloActual.nombre}</b>. Verifica en el Panel de Control que el enlace sea directo (<code>https://i.imgur.com/....png</code> o <code>.jpg</code>).
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-5">
          {/* SELECTOR DE 3 MODELOS (sin crossOrigin en miniaturas para evitar bloqueo de caché) */}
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

          {/* FORMULARIO: NOMBRE, MENSAJE, PASAJE Y ENVÍO CON FOTO */}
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
            En celular, al tocar <b>Enviar Foto + Mensaje por WhatsApp</b> se abre WhatsApp con la fotografía y el enlace del programa listos para enviar o subir a tu Estado.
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

// 2. Mejorar la pestaña Invitaciones (3) en AdminPanelView.jsx (verificador Imgur + opciones de configuración restauradas)
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');

  // Helper de normalización Imgur al inicio de AdminPanelView.jsx
  if (!adminCode.includes('function normalizeImgurInput')) {
    adminCode = adminCode.replace(
      'function compressImageFile(',
      `function normalizeImgurInput(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('/')) return trimmed;
  let url = trimmed.replace(/^http:\\/\\//i, 'https://');
  const single = url.match(/^https:\\/\\/(?:www\\.|m\\.)?imgur\\.com\\/([a-zA-Z0-9]+)(?:\\/?|\\?.*)?$/i);
  if (single && single[1]) {
    url = 'https://i.imgur.com/' + single[1] + '.png';
  }
  return url;
}

function isImgurAlbumUrl(raw) {
  return /imgur\\.com\\/(?:a|gallery)\\//i.test((raw || '').trim());
}

function compressImageFile(`
    );
  }

  // Reemplazar el bloque de la pestaña Invitaciones (3) para restaurar las opciones y validar los links
  const tabInvRegex = /\{\/\* TAB 2: 3 MODELOS DE INVITACIÓN \*\/\}[\s\S]*?(?=\{\/\* TAB 3: GESTIÓN DE DANZANTES \*\/\})/;
  const newTabInv = `{/* TAB 2: 3 MODELOS DE INVITACIÓN */}
      {tab === 'invitaciones' && (
        <div className="glass-morado rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              3 Modelos de Tarjeta de Invitación (Estado WhatsApp 1080 × 1920)
            </h3>
            <p className="text-xs text-purple-200/80 mt-0.5">
              Pega el enlace directo de Imgur (<code>https://i.imgur.com/....png</code> o <code>.jpg</code>) o sube cada diseño desde tu PC, y luego pulsa <b>Guardar en Nube</b>.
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
                    <span className="text-[10px] font-mono text-yellow-200/80">9:16 (1080×1920)</span>
                  </div>

                  <div className="flex justify-center">
                    <div className="w-36 aspect-[9/16] rounded-xl overflow-hidden border-2 border-yellow-400/45 bg-[#160424] shadow-lg">
                      {currentUrl && (
                        <img
                          src={currentUrl}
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
                          media: { ...form.media, [slot.urlKey]: normalizeImgurInput(e.target.value) },
                        })
                      }
                      placeholder="https://i.imgur.com/ejemplo.jpg"
                      className="w-full px-3 py-1.5 rounded-lg bg-purple-950 border border-yellow-500/30 text-xs text-white"
                    />
                    {isAlbum && (
                      <p className="text-[11px] text-rose-300 mt-1 leading-tight">
                        Ese es un enlace de álbum (<code>/a/</code>). Haz clic derecho en la foto en Imgur → "Copiar dirección de imagen" (<code>i.imgur.com/...</code>).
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

          {/* Configuración de las Tarjetas de Invitación (restaurada y sincronizada) */}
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
                Déjalo desactivado si tus 3 artes ya traen escudo arriba.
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
                Déjalo desactivado si tus 3 artes ya traen cinta y fondo oscuro.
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

      `;

  if (tabInvRegex.test(adminCode)) {
    adminCode = adminCode.replace(tabInvRegex, newTabInv);
    fs.writeFileSync(adminPath, adminCode, 'utf8');
    console.log('✔ Actualizado: src/modules/AdminPanelView.jsx');
  } else {
    console.warn('⚠ No se encontró la sección TAB 2 en AdminPanelView.jsx.');
  }
}

console.log('\n✅ Parche 17 aplicado: Carga de Imgur sin bloqueo CORS en Invitaciones + configuración restaurada en Panel.');
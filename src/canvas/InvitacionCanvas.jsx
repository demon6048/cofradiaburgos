import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';

export default function InvitacionCanvas({ data }) {
  const canvasRef = useRef(null);
  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [mensaje, setMensaje] = useState(
    'Tenemos el grato honor de invitarle a compartir nuestra fe y tradición en honor al Niño Jesús "Rey Burguitos".'
  );
  const [fechaTexto, setFechaTexto] = useState(
    '05 al 09 de Enero ' + data.anioFestividad + ' • ' + data.ciudad
  );
  const [usarFondoImagen, setUsarFondoImagen] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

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
      loadImg(data.media.logoUrl),
      usarFondoImagen ? loadImg(data.media.invitacionBgUrl || data.media.heroBgUrl) : Promise.resolve(null),
    ]).then(([logoImg, bgImg]) => {
      // Fondo base degradado
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, data.theme.primaryDark || '#160424');
      grad.addColorStop(0.5, data.theme.primary || '#3b0764');
      grad.addColorStop(1, data.theme.primaryDark || '#160424');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Fondo editable con imagen si está activo
      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const nw = bgImg.width * scale;
        const nh = bgImg.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(bgImg, (W - nw) / 2, (H - nh) / 2, nw, nh);
        ctx.restore();

        const darkOverlay = ctx.createLinearGradient(0, 0, 0, H);
        darkOverlay.addColorStop(0, 'rgba(22, 4, 36, 0.72)');
        darkOverlay.addColorStop(0.5, 'rgba(40, 6, 68, 0.55)');
        darkOverlay.addColorStop(1, 'rgba(22, 4, 36, 0.88)');
        ctx.fillStyle = darkOverlay;
        ctx.fillRect(0, 0, W, H);
      }

      // Marco dorado doble
      ctx.strokeStyle = data.theme.gold || '#e5b94c';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.lineWidth = 2;
      ctx.strokeRect(52, 52, W - 104, H - 104);

      if (logoImg) {
        const size = 250;
        ctx.drawImage(logoImg, (W - size) / 2, 90, size, size);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = data.theme.accent || '#00bfa5';
      ctx.font = 'bold 25px Montserrat, sans-serif';
      ctx.fillText('INVITACIÓN OFICIAL • FESTIVIDAD ' + data.anioFestividad, W / 2, 405);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 40px Cinzel, Georgia, serif';
      ctx.fillText(data.nombre.toUpperCase(), W / 2, 470, W - 150);

      ctx.fillStyle = '#f3e8ff';
      ctx.font = '24px Montserrat, sans-serif';
      ctx.fillText('Con especial cariño para:', W / 2, 565);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px Cinzel, Georgia, serif';
      ctx.fillText(invitado || 'Invitado Especial', W / 2, 635, W - 150);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.fillRect(W / 2 - 150, 672, 300, 3);

      ctx.fillStyle = '#ede9fe';
      ctx.font = '27px Montserrat, sans-serif';
      const words = (mensaje || '').split(' ');
      let line = '';
      let y = 742;
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        if (ctx.measureText(testLine).width > W - 190 && i > 0) {
          ctx.fillText(line.trim(), W / 2, y);
          line = words[i] + ' ';
          y += 40;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), W / 2, y);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 28px Cinzel, Georgia, serif';
      ctx.fillText(fechaTexto, W / 2, H - 152, W - 150);

      ctx.fillStyle = '#d8b4fe';
      ctx.font = '21px Montserrat, sans-serif';
      ctx.fillText(data.localInstitucional || data.ciudad, W / 2, H - 98, W - 150);
    });
  }, [data, invitado, mensaje, fechaTexto, usarFondoImagen]);

  const descargar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'invitacion-' + data.id + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
        Módulo de Invitaciones
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Crear Invitación Personalizada
      </h2>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-morado rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Nombre del Invitado o Familia
            </label>
            <input
              type="text"
              value={invitado}
              onChange={(e) => setInvitado(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Mensaje de Invitación
            </label>
            <textarea
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Fecha y Lugar
            </label>
            <input
              type="text"
              value={fechaTexto}
              onChange={(e) => setFechaTexto(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-purple-100 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={usarFondoImagen}
              onChange={(e) => setUsarFondoImagen(e.target.checked)}
              className="accent-yellow-400 w-4 h-4"
            />
            Usar imagen de fondo editable del Panel de Control
          </label>

          <button
            onClick={descargar}
            className="btn-dorado w-full py-3 rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Tarjeta PNG
          </button>
        </div>

        <div className="lg:col-span-7 flex justify-center">
          <div className="glass-morado p-4 rounded-2xl max-w-md w-full">
            <canvas
              ref={canvasRef}
              width={900}
              height={1125}
              className="w-full h-auto rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

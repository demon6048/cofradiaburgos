import React, { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, MessageCircle, Phone, Code2 } from 'lucide-react';

function formatPhoneDisplay(raw) {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('51')) {
    return '+51 ' + digits.slice(2, 5) + ' ' + digits.slice(5, 8) + ' ' + digits.slice(8);
  }
  if (digits.length === 9) {
    return '+51 ' + digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
  }
  return raw || '+51 989 631 010';
}

function buildCreatorWaPhone(raw) {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) return '51' + digits;
  return digits || '51989631010';
}

export default function Footer({ data, onOpenAdmin }) {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.media?.logoUrl]);

  const creadorNombre = data.creador?.nombre || 'J. Vizcarra';
  const rawFromData = data.creador?.whatsapp;
  const creadorRaw =
    !rawFromData || rawFromData === '51900000000' ? '51989631010' : rawFromData;
  const creadorWaPhone = buildCreatorWaPhone(creadorRaw);
  const creadorDisplay = formatPhoneDisplay(creadorRaw);
  const creadorCta =
    data.creador?.cta || '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

  const mensajeCotizacion = encodeURIComponent(
    'Hola ' +
      creadorNombre +
      ', vi la página web de ' +
      (data.nombre || 'la cuadrilla') +
      ' y me gustaría cotizar una web para mi cuadrilla de Negritos de Huánuco.'
  );

  const creadorWaHref =
    'https://api.whatsapp.com/send?phone=' + creadorWaPhone + '&text=' + mensajeCotizacion;

  return (
    <footer className="mt-16 border-t border-yellow-500/25 bg-[#11031c]/95 backdrop-blur-md pb-20 md:pb-12">
      <div className="borde-arcoiris-dorado opacity-75" />

      <div className="max-w-7xl mx-auto px-4 pt-9 pb-7 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          {data.media?.logoUrl && !logoFailed && (
            <img
              key={data.media.logoUrl}
              src={data.media.logoUrl}
              alt="Escudo"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-14 w-14 object-contain"
            />
          )}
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

      <div className="border-t border-yellow-500/20 bg-[#0b0114]/90">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-yellow-300 flex items-center justify-center sm:justify-start gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-teal-300" />
              Creado por <span className="font-festiva tracking-wide">{creadorNombre}</span>
            </p>
            <p className="text-[11px] sm:text-xs text-purple-200/80">{creadorCta}</p>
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

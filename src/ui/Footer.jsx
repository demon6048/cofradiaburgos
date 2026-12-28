import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer({ data, onOpenAdmin }) {
  return (
    <footer className="mt-16 border-t border-yellow-500/25 bg-[#11031c]">
      <div className="borde-arcoiris-dorado opacity-70" />
      <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <img
            src={data.media.logoUrl}
            alt="Escudo"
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
            className="px-3 py-1.5 rounded-md border border-yellow-500/30 hover:border-yellow-400 text-yellow-300 flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Administración
          </button>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import { BookOpen } from 'lucide-react';

export default function HistoriaView({ data }) {
  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Identidad y Devoción</p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-6">
        Nuestra Historia
      </h2>

      <div className="glass-morado rounded-2xl p-6 md:p-8 mb-8">
        <div className="flex items-center gap-2 text-yellow-300 font-festiva text-lg mb-3">
          <BookOpen className="w-5 h-5" />
          Reseña Institucional
        </div>
        <p className="text-purple-100/90 leading-relaxed">{data.historia.resena}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {(data.historia.hitos || []).map((h, i) => (
          <div key={i} className="glass-morado rounded-2xl p-6">
            <span className="inline-block px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-bold mb-3">
              {h.anio}
            </span>
            <h3 className="font-festiva text-lg font-bold text-yellow-200">{h.titulo}</h3>
            <p className="text-sm text-purple-200/80 mt-2">{h.detalle}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

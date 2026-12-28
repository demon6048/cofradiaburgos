import React from 'react';
import { CalendarCheck, MapPin } from 'lucide-react';

export default function ActividadesView({ data }) {
  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Agenda Institucional</p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Actividades y Ensayos
      </h2>

      <div className="space-y-4">
        {(data.actividades || []).map((act) => (
          <div
            key={act.id}
            className="glass-morado rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-300">
                {act.estado}
              </span>
              <h3 className="font-festiva text-xl font-bold text-yellow-200 mt-1">
                {act.titulo}
              </h3>
              <p className="text-sm text-purple-200/80 mt-2 flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-yellow-400" />
                {act.fecha}
              </p>
              <p className="text-xs text-purple-300/80 mt-1 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-300" />
                {act.lugar}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { Crown, Music, Flame, Heart } from 'lucide-react';

export default function MayordomiaView({ data }) {
  const lista = data.mayordomia || [];
  const diasUnicos = ['Todos', ...Array.from(new Set(lista.map((m) => m.dia || 'General')))];
  const [diaFiltro, setDiaFiltro] = useState('Todos');

  const filtrados =
    diaFiltro === 'Todos' ? lista : lista.filter((m) => (m.dia || 'General') === diaFiltro);

  const getIcon = (cargo = '') => {
    const lower = cargo.toLowerCase();
    if (lower.includes('banda')) return Music;
    if (lower.includes('castillo')) return Flame;
    if (lower.includes('misa') || lower.includes('recepción')) return Heart;
    return Crown;
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
        Agradecimiento y Devoción {data.anioFestividad}
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-3">
        Mayordomía Oficial {data.anioFestividad}
      </h2>
      <p className="text-sm text-purple-200/80 max-w-2xl mb-7">
        Nuestro profundo reconocimiento a las familias devotas, instituciones y padrinos que hacen posible cada jornada de fe en honor al {data.nombreNino || 'Niño Jesús'}.
      </p>

      {/* Filtro por jornada */}
      <div className="flex flex-wrap gap-2 mb-8">
        {diasUnicos.map((dia) => (
          <button
            key={dia}
            onClick={() => setDiaFiltro(dia)}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-bold transition ' +
              (diaFiltro === dia
                ? 'btn-dorado'
                : 'glass-morado text-purple-100 hover:border-yellow-400/60')
            }
          >
            {dia}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtrados.map((m) => {
          const Icon = getIcon(m.cargo);
          return (
            <div
              key={m.id}
              className="glass-morado rounded-2xl p-6 flex flex-col justify-between hover:border-yellow-400/65 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-950/90 border border-yellow-500/30 text-yellow-300 font-bold">
                    {m.dia || 'Festividad ' + data.anioFestividad}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-yellow-400/15 border border-yellow-400/45 text-yellow-300 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <p className="text-xs uppercase tracking-widest text-teal-300 font-bold">
                  {m.cargo}
                </p>
                <h3 className="font-festiva text-lg font-bold text-white mt-1.5 leading-snug">
                  {m.nombre}
                </h3>
              </div>

              {m.detalle && (
                <p className="text-xs text-purple-200/80 mt-4 pt-3 border-t border-yellow-500/20 leading-relaxed">
                  {m.detalle}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

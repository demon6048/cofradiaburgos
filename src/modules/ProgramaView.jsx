import React, { useState } from 'react';
import { Calendar, Clock, MapPin, FileText, ExternalLink, Crown, Music } from 'lucide-react';

export default function ProgramaView({ data }) {
  const [selectedDay, setSelectedDay] = useState(0);
  const dias = data.programaDias || [];
  const current = dias[selectedDay] || dias[0];

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            05 al 09 de Enero • {data.nombreNino || 'Niño Jesús'}
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            Programa General {data.anioFestividad}
          </h2>
          {data.bandaOficial && (
            <p className="text-xs sm:text-sm text-purple-200/85 mt-2 flex items-center gap-2">
              <Music className="w-4 h-4 text-yellow-400 shrink-0" />
              Ameniza: <span className="text-yellow-200 font-semibold">{data.bandaOficial}</span>
            </p>
          )}
        </div>

        {data.media.programaPdfUrl ? (
          <a
            href={data.media.programaPdfUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider inline-flex items-center gap-2 self-start"
          >
            <FileText className="w-4 h-4" />
            Abrir Programa PDF
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <div className="text-xs text-purple-200/80 border border-yellow-500/30 rounded-xl px-4 py-2.5 bg-purple-950/70">
            Local Institucional: <b className="text-yellow-300">{data.localInstitucional}</b>
          </div>
        )}
      </div>

      {/* Selector de los 5 días (05 al 09 de enero) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-7">
        {dias.map((d, idx) => (
          <button
            key={d.id || idx}
            onClick={() => setSelectedDay(idx)}
            className={
              'px-3 py-3 rounded-xl text-left transition border ' +
              (selectedDay === idx
                ? 'btn-dorado border-yellow-200 shadow-[0_0_20px_rgba(229,185,76,0.35)]'
                : 'glass-morado text-purple-100 hover:border-yellow-400/60')
            }
          >
            <div className="text-[10px] uppercase tracking-widest opacity-80">
              {d.fecha}
            </div>
            <div className="font-festiva text-sm font-bold mt-0.5">{d.dia}</div>
          </button>
        ))}
      </div>

      {current && (
        <div className="space-y-6">
          {/* Cuadro de Mayordomos del Día */}
          {current.mayordomosResumen && current.mayordomosResumen.length > 0 && (
            <div className="glass-morado rounded-2xl p-6">
              <div className="flex items-center gap-2 text-yellow-300 font-festiva text-lg font-bold mb-4">
                <Crown className="w-5 h-5" />
                Mayordomos y Padrinos — {current.dia} ({current.fecha})
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {current.mayordomosResumen.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-purple-950/70 border border-yellow-500/25"
                  >
                    <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold block">
                      {m.cargo}
                    </span>
                    <p className="text-sm font-semibold text-white mt-1 leading-snug">
                      {m.nombre}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cronograma de actividades por hora */}
          <div className="glass-morado rounded-2xl p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-yellow-500/25 pb-4">
              <div className="flex items-center gap-2 text-yellow-300 font-festiva text-xl font-bold">
                <Calendar className="w-5 h-5" />
                Cronograma — {current.dia} ({current.fecha})
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/40 text-teal-200">
                {(current.actividades || []).length} actividades
              </span>
            </div>

            <div className="space-y-3">
              {(current.actividades || []).map((act, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 rounded-xl bg-purple-950/65 border border-purple-500/25 hover:border-yellow-400/45 transition"
                >
                  <span className="px-3 py-1.5 rounded-lg bg-yellow-400/15 border border-yellow-400/45 text-yellow-300 text-xs font-bold flex items-center gap-1.5 shrink-0 w-fit">
                    <Clock className="w-3.5 h-3.5" />
                    {act.hora}
                  </span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-white leading-snug">{act.titulo}</h4>
                    <p className="text-xs text-purple-200/80 flex items-start gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-teal-300 shrink-0 mt-0.5" />
                      <span>{act.lugar}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {data.media.programaPdfUrl && (
        <div className="mt-8 glass-morado rounded-2xl p-4">
          <p className="text-xs uppercase tracking-widest text-yellow-300 mb-3">
            Vista previa del documento PDF oficial
          </p>
          <iframe
            src={data.media.programaPdfUrl}
            title="Programa PDF"
            className="w-full h-[540px] rounded-xl bg-white"
          />
        </div>
      )}
    </section>
  );
}

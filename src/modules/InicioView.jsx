import React, { useEffect, useState } from 'react';
import { Calendar, Users, Sparkles, Ticket, ArrowRight } from 'lucide-react';
import GaleriaCarrusel from '../ui/GaleriaCarrusel';

function getCountdown(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { dias: 0, horas: 0, min: 0, seg: 0 };
  }
  return {
    dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
    horas: Math.floor((diff / (1000 * 60 * 60)) % 24),
    min: Math.floor((diff / (1000 * 60)) % 60),
    seg: Math.floor((diff / 1000) % 60),
  };
}

export default function InicioView({ data, onNavigate }) {
  const [countdown, setCountdown] = useState(() => getCountdown(data.fechaInicioBaile));
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [data.media?.logoUrl]);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getCountdown(data.fechaInicioBaile));
    }, 1000);
    return () => clearInterval(id);
  }, [data.fechaInicioBaile]);

  const carruselArriba = data.galeriaConfig?.ubicacion === 'arriba';

  return (
    <div className="pb-12 overflow-x-clip">
      <section className="relative min-h-[82vh] flex items-center">
        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 py-14 w-full grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/75 border border-yellow-400/50 text-teal-300 text-xs font-semibold tracking-widest uppercase mb-5 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              {data.subtitulo} • {data.ciudad}
            </span>

            <h1 className="font-festiva text-3xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] leading-tight">
              {data.nombre}
            </h1>

            <p className="mt-4 text-purple-100 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              {data.lema}
            </p>

            <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto lg:mx-0">
              {[
                { label: 'Días', value: countdown.dias },
                { label: 'Horas', value: countdown.horas },
                { label: 'Min', value: countdown.min },
                { label: 'Seg', value: countdown.seg },
              ].map((item) => (
                <div
                  key={item.label}
                  className="glass-morado rounded-xl py-3 px-2 text-center"
                >
                  <div className="font-festiva text-xl sm:text-2xl font-bold text-yellow-300">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-purple-200/85">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <button
                onClick={() => onNavigate('programa')}
                className="btn-dorado px-6 py-3 rounded-xl text-sm uppercase tracking-wider flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Ver Programa {data.anioFestividad}
              </button>
              <button
                onClick={() => onNavigate('invitacion')}
                className="px-6 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider border border-teal-400/60 bg-purple-950/65 backdrop-blur-md text-teal-200 hover:bg-teal-500/25 flex items-center gap-2 transition"
              >
                <Ticket className="w-4 h-4" />
                Crear Invitación
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="glass-morado p-6 sm:p-8 rounded-3xl max-w-sm w-full text-center relative shadow-[0_0_50px_rgba(229,185,76,0.22)]">
              {data.media?.logoUrl && !logoFailed && (
                <img
                  key={data.media.logoUrl}
                  src={data.media.logoUrl}
                  alt={data.nombre}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-52 h-52 sm:w-64 sm:h-64 mx-auto object-contain animate-float-slow drop-shadow-[0_10px_25px_rgba(0,0,0,0.65)]"
                />
              )}
              <div className="mt-4 pt-4 border-t border-yellow-500/25">
                <p className="font-festiva text-yellow-300 font-bold tracking-wider">
                  FESTIVIDAD {data.anioFestividad}
                </p>
                <p className="text-xs text-purple-200/85 mt-1">
                  05 al 09 de Enero • {data.danzantes.length} integrantes registrados
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {carruselArriba && (
        <GaleriaCarrusel
          fotos={data.galeria}
          config={data.galeriaConfig}
          defaultTitulo={'Galería ' + data.nombre}
        />
      )}

      <section className="max-w-6xl mx-auto px-6 sm:px-10 mt-10 grid md:grid-cols-3 gap-6">
        {[
          {
            title: 'Programa Oficial ' + data.anioFestividad,
            desc: 'Del 05 al 09 de enero: misas, adoraciones al Rey Burguitos, visitas, locreadas y gran despedida.',
            icon: Calendar,
            tab: 'programa',
          },
          {
            title: 'Nuestra Cuadrilla',
            desc: 'Conoce a los Caporales, Guiadores, Corochanos, Turcos, Damas, Abanderados, Cargadoras y Danzantes de Pampa.',
            icon: Users,
            tab: 'cuadrilla',
          },
          {
            title: 'Creador de Invitaciones',
            desc: 'Personaliza y descarga al instante tu tarjeta oficial de invitación para compartir por WhatsApp.',
            icon: Ticket,
            tab: 'invitacion',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              onClick={() => onNavigate(card.tab)}
              className="glass-morado p-6 rounded-2xl text-left hover:border-yellow-400/70 transition group"
            >
              <div className="w-11 h-11 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-festiva text-lg font-bold text-yellow-200 group-hover:text-yellow-300">
                {card.title}
              </h3>
              <p className="text-sm text-purple-200/85 mt-2">{card.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-300">
                Explorar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </section>

      {!carruselArriba && (
        <GaleriaCarrusel
          fotos={data.galeria}
          config={data.galeriaConfig}
          defaultTitulo={'Galería ' + data.nombre}
        />
      )}
    </div>
  );
}

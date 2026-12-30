import React, { useState } from 'react';
import { Users, Search, Award, Heart } from 'lucide-react';

const ROLES = [
  'Todos',
  'Caporal',
  'Guiador',
  'Pampa',
  'Corochano',
  'Turco',
  'Dama',
  'Abanderado',
  'Cargadora',
];

export default function CuadrillaView({ data }) {
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const danzantes = data.danzantes || [];
  const filtrados = danzantes.filter((d) => {
    const matchRol = rolFiltro === 'Todos' || d.rol === rolFiltro;
    const matchTexto =
      d.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (d.cuadrilla || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      (d.rol || '').toLowerCase().includes(busqueda.toLowerCase());
    return matchRol && matchTexto;
  });

  const countByRol = (rol) =>
    rol === 'Todos' ? danzantes.length : danzantes.filter((d) => d.rol === rol).length;

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            Formación Oficial {data.anioFestividad}
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            La Cuadrilla
          </h2>
          <p className="text-xs text-purple-200/80 mt-1">
            Total registrados: <b className="text-yellow-300">{danzantes.length}</b> integrantes (incluyendo danzantes, personajes y cargadoras).
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-purple-300 absolute left-3 top-3" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar integrante o rol..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-purple-950/85 border border-yellow-500/30 text-sm text-white placeholder-purple-300/60 focus:outline-none focus:border-yellow-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {ROLES.map((rol) => (
          <button
            key={rol}
            onClick={() => setRolFiltro(rol)}
            className={
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ' +
              (rolFiltro === rol
                ? 'btn-dorado'
                : 'glass-morado text-purple-200 hover:border-yellow-400/60')
            }
          >
            <span>{rol === 'Cargadora' ? 'Cargadoras' : rol}</span>
            <span className="opacity-75 text-[10px]">({countByRol(rol)})</span>
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((d) => (
          <div
            key={d.id}
            className="glass-morado rounded-2xl p-5 flex items-center gap-4 hover:border-yellow-400/60 transition"
          >
            {d.fotoUrl ? (
              <img
                src={d.fotoUrl}
                alt={d.nombre}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-yellow-400/50 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-400/25 to-purple-700/45 border border-yellow-400/40 flex items-center justify-center text-yellow-300 shrink-0">
                {d.rol === 'Caporal' ? (
                  <Award className="w-6 h-6" />
                ) : d.rol === 'Cargadora' ? (
                  <Heart className="w-6 h-6 text-pink-300" />
                ) : (
                  <Users className="w-6 h-6" />
                )}
              </div>
            )}

            <div className="min-w-0">
              <span
                className={
                  'text-[10px] uppercase tracking-widest px-2 py-0.5 rounded font-bold ' +
                  (d.rol === 'Cargadora'
                    ? 'bg-pink-500/20 text-pink-200'
                    : 'bg-teal-500/20 text-teal-300')
                }
              >
                {d.rol}
              </span>
              <h3 className="font-festiva text-base font-bold text-white mt-1 truncate">
                {d.nombre}
              </h3>
              <p className="text-xs text-purple-200/75 truncate">
                {d.cuadrilla} • {d.estado}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filtrados.length === 0 && (
        <div className="glass-morado rounded-2xl p-8 text-center text-purple-200/80">
          No hay integrantes que coincidan con el filtro actual. Puedes agregarlos desde el Panel de Control.
        </div>
      )}
    </section>
  );
}

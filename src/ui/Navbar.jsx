import React, { useEffect, useState } from 'react';
import { Menu, X, ShieldCheck, Sparkles } from 'lucide-react';

export default function Navbar({ data, activeTab, onChangeTab }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = data.navItems.map((item) =>
    item.id === 'programa'
      ? { ...item, label: 'PROGRAMA ' + data.anioFestividad }
      : item
  );

  const handleSelect = (id) => {
    onChangeTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Cinta institucional superior (se oculta suavemente al bajar) */}
      <div
        className={
          'overflow-hidden transition-all duration-300 bg-[#11021d] border-b border-yellow-500/20 ' +
          (scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100')
        }
      >
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-center sm:justify-between text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-purple-200/85">
          <span className="flex items-center gap-1.5 text-yellow-300/95 font-semibold">
            <Sparkles className="w-3 h-3 text-teal-300" />
            {data.nombreNino || 'Niño Jesús'} • 05 al 09 de Enero {data.anioFestividad}
          </span>
          <span className="hidden sm:inline text-purple-300/80">
            {data.localInstitucional || data.ciudad}
          </span>
        </div>
      </div>

      {/* Filigrana superior */}
      <div className="filigrana-dorada w-full" />

      {/* Barra principal con cristal morado imperial */}
      <div
        className={
          'w-full transition-all duration-300 backdrop-blur-xl ' +
          (scrolled
            ? 'shadow-[0_14px_38px_rgba(0,0,0,0.65)]'
            : 'shadow-[0_8px_28px_rgba(0,0,0,0.45)]')
        }
        style={{
          background: scrolled
            ? 'linear-gradient(180deg, rgba(18, 3, 32, 0.96) 0%, rgba(40, 6, 68, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(24, 4, 40, 0.92) 0%, rgba(52, 9, 88, 0.88) 100%)',
        }}
      >
        <div
          className={
            'max-w-7xl mx-auto px-4 flex items-center justify-between gap-3 transition-all duration-300 ' +
            (scrolled ? 'h-16' : 'h-16 md:h-20')
          }
        >
          {/* Escudo con aura dorada */}
          <button
            onClick={() => handleSelect('inicio')}
            className="flex items-center gap-2.5 text-left shrink-0 group"
          >
            <img
              src={data.media.logoUrl}
              alt="Escudo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className={
                'object-contain escudo-aura transition-all duration-300 ' +
                (scrolled ? 'h-10 w-10' : 'h-12 w-12 md:h-14 md:w-14')
              }
            />
            <div className="lg:hidden leading-tight">
              <div className="font-festiva text-xs font-bold text-yellow-300 line-clamp-1">
                {data.nombre}
              </div>
              <div className="text-[10px] text-purple-200/80">{data.ciudad}</div>
            </div>
          </button>

          {/* Menú Escritorio con halo y diamante dorado */}
          <nav className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 flex-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'nav-item-royal px-2 py-2.5 font-festiva text-xs xl:text-[13px] font-bold tracking-[0.14em] uppercase ' +
                    (isActive
                      ? 'nav-activo-glow nav-spotlight rounded-lg scale-105'
                      : 'text-slate-100/90 hover:text-yellow-200')
                  }
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-1 right-1 -bottom-0.5 flex flex-col items-center pointer-events-none">
                      <span className="w-full h-[2px] nav-diamante" />
                      <span className="w-2 h-2 rotate-45 bg-yellow-300 -mt-[5px] shadow-[0_0_12px_#facc15] border border-amber-100" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Panel Admin + Menú móvil */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleSelect('admin')}
              title="Panel de Control"
              className={
                'px-2.5 py-2 rounded-lg border transition-all flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ' +
                (activeTab === 'admin'
                  ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300 shadow-[0_0_15px_rgba(229,185,76,0.35)]'
                  : 'border-yellow-500/30 bg-purple-950/60 text-purple-100 hover:border-yellow-400/70 hover:text-yellow-300')
              }
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">Panel</span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-yellow-500/40 text-yellow-300 bg-purple-950/60"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Línea inferior arcoíris dorado con brillo animado */}
      <div className="borde-arcoiris-dorado w-full" />

      {/* Menú lateral desplegable en móvil */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/75 backdrop-blur-sm">
          <div className="w-72 max-w-[82vw] h-full bg-[#1a052c]/95 border-r border-yellow-500/35 p-5 flex flex-col gap-2 overflow-y-auto">
            <p className="text-[11px] uppercase tracking-widest text-teal-300 mb-2">
              Navegación Principal
            </p>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'text-left px-4 py-3 rounded-lg font-festiva text-sm font-bold tracking-wider transition-all ' +
                    (isActive
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/50 shadow-[0_0_14px_rgba(229,185,76,0.2)]'
                      : 'text-purple-100 hover:bg-purple-900/50')
                  }
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => handleSelect('admin')}
              className="mt-4 px-4 py-3 rounded-lg border border-teal-400/40 text-teal-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Panel de Control
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

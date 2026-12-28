import React from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export default function ReproductorFlotante({
  isPlaying,
  titulo,
  audioError,
  onToggle,
}) {
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <button
        type="button"
        onClick={onToggle}
        title={isPlaying ? 'Pausar música de adoración' : 'Reproducir música de adoración'}
        className={
          'group flex items-center gap-2.5 pl-3 pr-3.5 py-2.5 rounded-full border backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all ' +
          (isPlaying
            ? 'bg-[#2a0746]/90 border-yellow-400/75 text-yellow-200'
            : 'bg-[#170426]/85 border-yellow-500/35 text-purple-200 hover:border-yellow-400')
        }
      >
        <span
          className={
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0 ' +
            (isPlaying
              ? 'bg-gradient-to-br from-yellow-300 to-amber-500 text-[#1c052b]'
              : 'bg-purple-900/90 text-yellow-300')
          }
        >
          {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </span>

        <div className="text-left leading-tight hidden sm:block max-w-[180px]">
          <p className="text-[10px] uppercase tracking-widest text-teal-300 font-bold flex items-center gap-1">
            <Music className="w-3 h-3" />
            {isPlaying ? 'Sonando ahora' : audioError ? 'Sin archivo MP3' : 'Música pausada'}
          </p>
          <p className="text-[11px] font-semibold text-white truncate">
            {titulo || 'Adoración al Rey Burguitos'}
          </p>
        </div>

        {/* Barras animadas cuando suena la melodía */}
        {isPlaying && (
          <span className="flex items-end gap-0.5 h-3.5 w-3.5">
            <span className="w-1 bg-yellow-300 rounded-full eq-bar-1" />
            <span className="w-1 bg-teal-300 rounded-full eq-bar-2" />
            <span className="w-1 bg-yellow-400 rounded-full eq-bar-3" />
          </span>
        )}
      </button>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function Preloader({ data, onFinish }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 5;
      });
    }, 65);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const out = setTimeout(() => onFinish(), 450);
      return () => clearTimeout(out);
    }
  }, [progress, onFinish]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{
        background:
          'radial-gradient(circle at center, var(--color-primary) 0%, var(--color-primary-dark) 75%)',
      }}
    >
      <div className="relative mb-6 animate-float-slow">
        <div className="absolute -inset-4 rounded-full bg-yellow-400/20 blur-2xl" />
        <img
          src={data.media.logoUrl}
          alt={data.nombre}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="relative h-36 w-36 md:h-44 md:w-44 object-contain drop-shadow-[0_0_25px_rgba(229,185,76,0.65)]"
        />
      </div>

      <p className="text-xs uppercase tracking-[0.35em] text-teal-300 mb-2 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
        Bienvenidos al Portal Oficial
        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
      </p>

      <h1 className="font-festiva text-2xl md:text-4xl font-bold text-yellow-300 tracking-wide max-w-2xl">
        {data.nombre}
      </h1>
      <p className="text-purple-200/80 text-sm mt-1">
        {data.ciudad} • Festividad {data.anioFestividad}
      </p>

      <div className="w-64 md:w-80 h-1.5 bg-purple-950/90 rounded-full overflow-hidden mt-7 border border-yellow-500/30">
        <div
          className="h-full transition-all duration-100 rounded-full"
          style={{
            width: progress + '%',
            background: 'linear-gradient(90deg, var(--color-accent), var(--color-gold), var(--color-magenta))',
          }}
        />
      </div>

      <button
        onClick={onFinish}
        className="mt-5 text-xs uppercase tracking-widest text-yellow-200/80 hover:text-yellow-300 underline underline-offset-4"
      >
        Ingresar ahora ({progress}%)
      </button>
    </div>
  );
}

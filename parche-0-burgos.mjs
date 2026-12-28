import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-0-' + new Date().toISOString().replace(/[:.]/g, '-')
);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeFileSafe(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  ensureDir(path.dirname(fullPath));

  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(BACKUP_DIR, relPath);
    ensureDir(path.dirname(backupPath));
    fs.copyFileSync(fullPath, backupPath);
  }

  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log('✔ Creado:', relPath);
}

ensureDir(path.join(ROOT, '.backups'));
ensureDir(path.join(ROOT, 'public', 'images'));

const files = {
  'package.json': `
{
  "name": "cuadrilla-burgos",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.17",
    "vite": "^5.4.11"
  }
}
`,

  'vite.config.js': `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`,

  '.gitignore': `
node_modules
dist
.backups
.env
.env.local
`,

  'tailwind.config.js': `
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        body: ['"Montserrat"', 'system-ui', 'sans-serif'],
      },
      colors: {
        imperial: 'var(--color-primary)',
        imperialDark: 'var(--color-primary-dark)',
        dorado: 'var(--color-gold)',
        acento: 'var(--color-accent)',
      },
    },
  },
  plugins: [],
};
`,

  'postcss.config.js': `
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`,

  'index.html': `
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Asociación Folklórica Señor de Burgos | Negritos de Huánuco</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800&family=Montserrat:wght@300;400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#160424] text-white antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,

  'src/index.css': `
@tailwind base;
@tailwind components;
@tailwind utilities;
`,

  'src/styles/theme.css': `
:root {
  --color-primary: #3b0764;
  --color-primary-dark: #160424;
  --color-gold: #e5b94c;
  --color-accent: #00bfa5;
  --color-magenta: #d81b60;
}

body {
  font-family: 'Montserrat', system-ui, sans-serif;
  background-color: var(--color-primary-dark);
  color: #f8f5ff;
  overflow-x: hidden;
}

.font-festiva {
  font-family: 'Cinzel', Georgia, serif;
}

.borde-arcoiris-dorado {
  height: 3px;
  background: linear-gradient(
    90deg,
    var(--color-gold) 0%,
    var(--color-accent) 22%,
    #2563eb 42%,
    var(--color-gold) 65%,
    var(--color-magenta) 86%,
    var(--color-gold) 100%
  );
}

.nav-activo-glow {
  color: var(--color-gold);
  text-shadow: 0 0 14px rgba(229, 185, 76, 0.7);
}

.nav-diamante {
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}

.glass-morado {
  background: linear-gradient(145deg, rgba(46, 9, 78, 0.82), rgba(20, 4, 34, 0.92));
  border: 1px solid rgba(229, 185, 76, 0.28);
  backdrop-filter: blur(10px);
}

.btn-dorado {
  background: linear-gradient(135deg, #f3d078 0%, #c9922c 100%);
  color: #1c052b;
  font-weight: 700;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-dorado:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(229, 185, 76, 0.35);
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.animate-float-slow {
  animation: floatSlow 4s ease-in-out infinite;
}
`,

  'src/config/cuadrillaConfig.js': `
export const DEFAULT_CUADRILLA_CONFIG = {
  id: 'senor-de-burgos',
  nombre: 'Asociación Folklórica Señor de Burgos',
  subtitulo: 'Cofradía de Negritos de Huánuco',
  ciudad: 'Huánuco - Perú',
  anioFestividad: '2027',
  fechaInicioBaile: '2027-01-01T08:00:00',
  lema: 'Fe, tradición y elegancia al compás del cotón y la campanilla',
  whatsapp: '51900000000',
  adminPin: '2027',

  media: {
    logoUrl: '/images/logo-cuadrilla.png',
    heroBgUrl: '/images/hero-cuadrilla.png',
    historiaBgUrl: '/images/hero-cuadrilla.png',
    programaPdfUrl: '',
  },

  theme: {
    primary: '#3b0764',
    primaryDark: '#160424',
    gold: '#e5b94c',
    accent: '#00bfa5',
    magenta: '#d81b60',
  },

  navItems: [
    { id: 'inicio', label: 'INICIO' },
    { id: 'programa', label: 'PROGRAMA 2027' },
    { id: 'historia', label: 'HISTORIA' },
    { id: 'mayordomia', label: 'MAYORDOMÍA' },
    { id: 'cuadrilla', label: 'LA CUADRILLA' },
    { id: 'actividades', label: 'ACTIVIDADES' },
    { id: 'catalogo', label: 'CATÁLOGO' },
    { id: 'invitacion', label: 'CREAR INVITACIÓN' },
  ],

  historia: {
    resena:
      'Nacida de la profunda devoción al Niño Jesús en la tierra huanuqueña, la Asociación Folklórica Señor de Burgos preserva la majestuosidad de los bordados en pedrería, la marcialidad del paso y la alegría de la festividad navideña.',
    hitos: [
      { anio: 'Fundación', titulo: 'Origen de la devoción', detalle: 'Familias devotas se reúnen para rendir homenaje al Niño Jesús con la danza tradicional.' },
      { anio: 'Identidad', titulo: 'Colores Morado, Dorado y Turquesa', detalle: 'Símbolos de solemnidad, realeza y esperanza que distinguen nuestra vestimenta.' },
      { anio: '2027', titulo: 'Transformación Digital', detalle: 'Lanzamiento del portal oficial para compartir el programa, integrantes e invitaciones.' },
    ],
  },

  programaDias: [
    {
      id: 'dia-1',
      dia: 'Día 1 - Víspera y Salida',
      fecha: '01 de Enero',
      actividades: [
        { hora: '07:00 AM', titulo: 'Concentración de la Cuadrilla', lugar: 'Local Institucional' },
        { hora: '09:00 AM', titulo: 'Misa de Honor al Niño Jesús', lugar: 'Iglesia Matriz / Capilla' },
        { hora: '11:00 AM', titulo: 'Primera Adoración y Pasacalle', lugar: 'Plaza de Armas de Huánuco' },
      ],
    },
    {
      id: 'dia-2',
      dia: 'Día 2 - Día Central',
      fecha: '02 de Enero',
      actividades: [
        { hora: '08:30 AM', titulo: 'Desayuno de Confraternidad', lugar: 'Casa del Mayordomo' },
        { hora: '01:00 PM', titulo: 'Almuerzo Oficial y Mudanzas', lugar: 'Sede Central' },
        { hora: '07:00 PM', titulo: 'Gran Adoración Nocturna', lugar: 'Atrio Principal' },
      ],
    },
    {
      id: 'dia-3',
      dia: 'Día 3 - Despedida',
      fecha: '03 de Enero',
      actividades: [
        { hora: '10:00 AM', titulo: 'Visitas a Familias Devotas', lugar: 'Recorrido Urbano' },
        { hora: '06:00 PM', titulo: 'Despedida y Cambio de Mayordomía', lugar: 'Capilla / Local Oficial' },
      ],
    },
  ],

  mayordomia: [
    { id: 1, cargo: 'Mayordomo Principal 2027', nombre: 'Familia Por Definir', detalle: 'Responsable de la festividad central y veneración al Niño Jesús.' },
    { id: 2, cargo: 'Presidente de la Asociación', nombre: 'Directiva Institucional', detalle: 'Coordinación general, disciplina y preservación cultural.' },
    { id: 3, cargo: 'Padrinos de Banda y Vestuario', nombre: 'Devotos y Padrinos 2027', detalle: 'Apoyo permanente a la música y elegancia de la cuadrilla.' },
  ],

  danzantes: [
    { id: 1, nombre: 'Caporal Primero (Ejemplo)', rol: 'Caporal', cuadrilla: 'Fila A', estado: 'Activo' },
    { id: 2, nombre: 'Caporal Segundo (Ejemplo)', rol: 'Caporal', cuadrilla: 'Fila B', estado: 'Activo' },
    { id: 3, nombre: 'Corochano Mayor (Ejemplo)', rol: 'Corochano', cuadrilla: 'Personaje', estado: 'Activo' },
    { id: 4, nombre: 'Dama de Honor (Ejemplo)', rol: 'Dama', cuadrilla: 'Personaje', estado: 'Activo' },
    { id: 5, nombre: 'Turco Principal (Ejemplo)', rol: 'Turco', cuadrilla: 'Personaje', estado: 'Activo' },
    { id: 6, nombre: 'Abanderado (Ejemplo)', rol: 'Abanderado', cuadrilla: 'Personaje', estado: 'Activo' },
    { id: 7, nombre: 'Danzante Pampa 01', rol: 'Pampa', cuadrilla: 'Fila A', estado: 'Activo' },
  ],

  actividades: [
    { id: 1, titulo: 'Ensayos Generales 2027', fecha: 'Sábados y Domingos - 7:00 PM', lugar: 'Parque / Local de Ensayo', estado: 'En curso' },
    { id: 2, titulo: 'Gran Actividad Pro-Fondos', fecha: 'Próximamente', lugar: 'Huánuco', estado: 'Programado' },
  ],

  catalogo: [
    { id: 1, nombre: 'Polo Oficial de Ensayo 2027', precio: 'S/ 45.00', categoria: 'Indumentaria', descripcion: 'Algodón pima morado imperial con estampado dorado del escudo.' },
    { id: 2, nombre: 'Gorra Bordada Señor de Burgos', precio: 'S/ 35.00', categoria: 'Accesorios', descripcion: 'Bordado 3D en hilo dorado y detalles turquesa.' },
    { id: 3, nombre: 'Llavero Escudo Institucional', precio: 'S/ 15.00', categoria: 'Recuerdos', descripcion: 'Acabado metálico dorado de colección.' },
  ],
};
`,

  'src/config/firebaseConfig.js': `
// Base preparada para el Parche 1 (Conexión con Firebase Firestore)
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const IS_FIREBASE_READY = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
`,

  'src/services/storageService.js': `
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';

const STORAGE_KEY = 'cuadrilla_portal_data_v1';

export function loadCuadrillaData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUADRILLA_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CUADRILLA_CONFIG,
      ...parsed,
      media: { ...DEFAULT_CUADRILLA_CONFIG.media, ...(parsed.media || {}) },
      theme: { ...DEFAULT_CUADRILLA_CONFIG.theme, ...(parsed.theme || {}) },
    };
  } catch (err) {
    console.warn('No se pudo leer almacenamiento local, usando base:', err);
    return DEFAULT_CUADRILLA_CONFIG;
  }
}

export function saveCuadrillaData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true, mode: 'local' };
  } catch (err) {
    console.error('Error guardando datos:', err);
    return { ok: false, error: err.message };
  }
}

export function resetCuadrillaData() {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_CUADRILLA_CONFIG;
}
`,

  'src/ui/Preloader.jsx': `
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
`,

  'src/ui/Navbar.jsx': `
import React, { useState } from 'react';
import { Menu, X, ShieldCheck } from 'lucide-react';

export default function Navbar({ data, activeTab, onChangeTab }) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 shadow-2xl">
      <div
        className="w-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(24, 4, 40, 0.98) 0%, rgba(45, 7, 74, 0.96) 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 flex items-center justify-between gap-3">
          <button
            onClick={() => handleSelect('inicio')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <img
              src={data.media.logoUrl}
              alt="Escudo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-11 w-11 object-contain drop-shadow-[0_0_8px_rgba(229,185,76,0.5)]"
            />
            <div className="lg:hidden leading-tight">
              <div className="font-festiva text-xs font-bold text-yellow-300 line-clamp-1">
                {data.nombre}
              </div>
              <div className="text-[10px] text-purple-200/80">{data.ciudad}</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 flex-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={
                    'relative py-2 font-festiva text-xs xl:text-sm font-bold tracking-[0.12em] uppercase transition-all ' +
                    (isActive
                      ? 'nav-activo-glow scale-105'
                      : 'text-slate-100/90 hover:text-yellow-300')
                  }
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 flex flex-col items-center">
                      <span className="w-full h-[2px] nav-diamante" />
                      <span className="w-1.5 h-1.5 rotate-45 bg-yellow-300 -mt-[4px] shadow-[0_0_8px_#facc15]" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleSelect('admin')}
              title="Panel de Control"
              className={
                'p-2 rounded-lg border transition-colors ' +
                (activeTab === 'admin'
                  ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300'
                  : 'border-purple-400/30 text-purple-200 hover:border-yellow-400/60 hover:text-yellow-300')
              }
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-yellow-500/40 text-yellow-300"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="borde-arcoiris-dorado w-full" />

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/70 backdrop-blur-sm">
          <div className="w-72 max-w-[82vw] h-full bg-[#1a052c] border-r border-yellow-500/30 p-5 flex flex-col gap-2 overflow-y-auto">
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
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/50'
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
`,

  'src/ui/Footer.jsx': `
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
`,

  'src/modules/InicioView.jsx': `
import React, { useEffect, useState } from 'react';
import { Calendar, Users, Sparkles, Ticket, ArrowRight } from 'lucide-react';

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

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getCountdown(data.fechaInicioBaile));
    }, 1000);
    return () => clearInterval(id);
  }, [data.fechaInicioBaile]);

  return (
    <div>
      <section className="relative min-h-[82vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(' + data.media.heroBgUrl + ')',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(22,4,36,0.68) 0%, rgba(43,6,66,0.58) 50%, rgba(22,4,36,0.97) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-14 w-full grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/80 border border-yellow-400/50 text-teal-300 text-xs font-semibold tracking-widest uppercase mb-5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              {data.subtitulo} • {data.ciudad}
            </span>

            <h1 className="font-festiva text-3xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-amber-500 drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)] leading-tight">
              {data.nombre}
            </h1>

            <p className="mt-4 text-purple-100/90 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0">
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
                  <div className="text-[10px] uppercase tracking-widest text-purple-200/80">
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
                className="px-6 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider border border-teal-400/60 bg-teal-500/15 text-teal-200 hover:bg-teal-500/25 flex items-center gap-2 transition"
              >
                <Ticket className="w-4 h-4" />
                Crear Invitación
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="glass-morado p-6 sm:p-8 rounded-3xl max-w-sm w-full text-center relative shadow-[0_0_50px_rgba(229,185,76,0.2)]">
              <img
                src={data.media.logoUrl}
                alt={data.nombre}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="w-52 h-52 sm:w-64 sm:h-64 mx-auto object-contain animate-float-slow drop-shadow-[0_10px_25px_rgba(0,0,0,0.65)]"
              />
              <div className="mt-4 pt-4 border-t border-yellow-500/25">
                <p className="font-festiva text-yellow-300 font-bold tracking-wider">
                  FESTIVIDAD {data.anioFestividad}
                </p>
                <p className="text-xs text-purple-200/80 mt-1">
                  {data.danzantes.length} integrantes registrados en la cuadrilla
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 mt-12 grid md:grid-cols-3 gap-6">
        {[
          {
            title: 'Programa Oficial ' + data.anioFestividad,
            desc: 'Consulta los días de baile, horarios de misa, adoraciones y descarga el programa en PDF.',
            icon: Calendar,
            tab: 'programa',
          },
          {
            title: 'Nuestra Cuadrilla',
            desc: 'Conoce a los Caporales, Corochanos, Turcos, Damas, Abanderados y Danzantes de Pampa.',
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
              <p className="text-sm text-purple-200/80 mt-2">{card.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-300">
                Explorar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
`,

  'src/modules/ProgramaView.jsx': `
import React, { useState } from 'react';
import { Calendar, Clock, MapPin, FileText, ExternalLink } from 'lucide-react';

export default function ProgramaView({ data }) {
  const [selectedDay, setSelectedDay] = useState(0);
  const dias = data.programaDias || [];
  const current = dias[selectedDay] || dias[0];

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
            Cronograma de Festividad
          </p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            Programa Oficial {data.anioFestividad}
          </h2>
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
          <div className="text-xs text-purple-200/75 border border-yellow-500/30 rounded-xl px-4 py-2.5 bg-purple-950/60">
            Puedes vincular un enlace de PDF oficial desde el <b>Panel de Control</b>.
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {dias.map((d, idx) => (
          <button
            key={d.id || idx}
            onClick={() => setSelectedDay(idx)}
            className={
              'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ' +
              (selectedDay === idx
                ? 'btn-dorado'
                : 'glass-morado text-purple-100 hover:border-yellow-400/60')
            }
          >
            {d.dia} {d.fecha ? '• ' + d.fecha : ''}
          </button>
        ))}
      </div>

      {current && (
        <div className="glass-morado rounded-2xl p-6 md:p-8 space-y-4">
          <div className="flex items-center gap-2 text-yellow-300 font-festiva text-xl font-bold border-b border-yellow-500/25 pb-4">
            <Calendar className="w-5 h-5" />
            {current.dia} {current.fecha ? '— ' + current.fecha : ''}
          </div>

          <div className="space-y-3">
            {(current.actividades || []).map((act, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-purple-950/60 border border-purple-500/25"
              >
                <div className="flex items-start gap-3">
                  <span className="px-3 py-1 rounded-lg bg-yellow-400/15 border border-yellow-400/40 text-yellow-300 text-xs font-bold flex items-center gap-1.5 shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    {act.hora}
                  </span>
                  <div>
                    <h4 className="font-semibold text-white">{act.titulo}</h4>
                    <p className="text-xs text-purple-200/75 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-300" />
                      {act.lugar}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.media.programaPdfUrl && (
        <div className="mt-8 glass-morado rounded-2xl p-4">
          <p className="text-xs uppercase tracking-widest text-yellow-300 mb-3">
            Vista previa del documento PDF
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
`,

  'src/modules/HistoriaView.jsx': `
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
`,

  'src/modules/MayordomiaView.jsx': `
import React from 'react';
import { Crown } from 'lucide-react';

export default function MayordomiaView({ data }) {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
        Compromiso y Fe {data.anioFestividad}
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Mayordomía y Directiva
      </h2>

      <div className="grid md:grid-cols-3 gap-6">
        {(data.mayordomia || []).map((m) => (
          <div key={m.id} className="glass-morado rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-yellow-400/15 border border-yellow-400/50 text-yellow-300 flex items-center justify-center mx-auto mb-4">
              <Crown className="w-6 h-6" />
            </div>
            <p className="text-xs uppercase tracking-widest text-teal-300">{m.cargo}</p>
            <h3 className="font-festiva text-xl font-bold text-yellow-200 mt-2">{m.nombre}</h3>
            <p className="text-sm text-purple-200/80 mt-3">{m.detalle}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
`,

  'src/modules/CuadrillaView.jsx': `
import React, { useState } from 'react';
import { Users, Search } from 'lucide-react';

const ROLES = ['Todos', 'Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'];

export default function CuadrillaView({ data }) {
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const filtrados = (data.danzantes || []).filter((d) => {
    const matchRol = rolFiltro === 'Todos' || d.rol === rolFiltro;
    const matchTexto = d.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return matchRol && matchTexto;
  });

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Integrantes Oficiales</p>
          <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1">
            La Cuadrilla {data.anioFestividad}
          </h2>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-purple-300 absolute left-3 top-3" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar danzante..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-purple-950/80 border border-yellow-500/30 text-sm text-white placeholder-purple-300/60 focus:outline-none focus:border-yellow-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {ROLES.map((rol) => (
          <button
            key={rol}
            onClick={() => setRolFiltro(rol)}
            className={
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition ' +
              (rolFiltro === rol
                ? 'btn-dorado'
                : 'glass-morado text-purple-200 hover:border-yellow-400/60')
            }
          >
            {rol}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((d) => (
          <div key={d.id} className="glass-morado rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400/25 to-purple-700/40 border border-yellow-400/40 flex items-center justify-center text-yellow-300 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold">
                {d.rol}
              </span>
              <h3 className="font-festiva text-base font-bold text-white mt-1">{d.nombre}</h3>
              <p className="text-xs text-purple-200/75">
                {d.cuadrilla} • {d.estado}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filtrados.length === 0 && (
        <div className="glass-morado rounded-2xl p-8 text-center text-purple-200/80">
          No hay danzantes que coincidan con el filtro actual. Puedes registrarlos desde el Panel de Control.
        </div>
      )}
    </section>
  );
}
`,

  'src/modules/ActividadesView.jsx': `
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
`,

  'src/modules/CatalogoView.jsx': `
import React from 'react';
import { ShoppingBag, MessageCircle } from 'lucide-react';

export default function CatalogoView({ data }) {
  const pedirWhatsapp = (prod) => {
    const msg = encodeURIComponent(
      'Hola, deseo consultar por "' + prod.nombre + '" (' + prod.precio + ') de ' + data.nombre + '.'
    );
    window.open('https://wa.me/' + data.whatsapp + '?text=' + msg, '_blank');
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Tienda Institucional</p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Catálogo Oficial
      </h2>

      <div className="grid md:grid-cols-3 gap-6">
        {(data.catalogo || []).map((prod) => (
          <div key={prod.id} className="glass-morado rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold">
                {prod.categoria}
              </span>
              <h3 className="font-festiva text-lg font-bold text-yellow-200 mt-1">{prod.nombre}</h3>
              <p className="text-sm text-purple-200/80 mt-2">{prod.descripcion}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-yellow-500/20 flex items-center justify-between">
              <span className="font-festiva text-xl font-bold text-yellow-300">{prod.precio}</span>
              <button
                onClick={() => pedirWhatsapp(prod)}
                className="btn-dorado px-4 py-2 rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Pedir
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
`,

  'src/canvas/InvitacionCanvas.jsx': `
import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';

export default function InvitacionCanvas({ data }) {
  const canvasRef = useRef(null);
  const [invitado, setInvitado] = useState('Familia y Amigos Devotos');
  const [mensaje, setMensaje] = useState(
    'Tenemos el grato honor de invitarle a compartir nuestra fe y tradición en honor al Niño Jesús.'
  );
  const [fechaTexto, setFechaTexto] = useState('Enero ' + data.anioFestividad + ' • ' + data.ciudad);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const drawCard = (logoImg) => {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, data.theme.primaryDark || '#160424');
      grad.addColorStop(0.5, data.theme.primary || '#3b0764');
      grad.addColorStop(1, data.theme.primaryDark || '#160424');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = data.theme.gold || '#e5b94c';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.lineWidth = 2;
      ctx.strokeRect(52, 52, W - 104, H - 104);

      const radial = ctx.createRadialGradient(W / 2, 260, 20, W / 2, 260, 320);
      radial.addColorStop(0, 'rgba(229, 185, 76, 0.35)');
      radial.addColorStop(1, 'rgba(229, 185, 76, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, W, 620);

      if (logoImg) {
        const size = 250;
        ctx.drawImage(logoImg, (W - size) / 2, 95, size, size);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = data.theme.accent || '#00bfa5';
      ctx.font = 'bold 26px Montserrat, sans-serif';
      ctx.fillText('INVITACIÓN OFICIAL • ' + data.anioFestividad, W / 2, 410);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 42px Cinzel, Georgia, serif';
      ctx.fillText(data.nombre.toUpperCase(), W / 2, 478, W - 160);

      ctx.fillStyle = '#f3e8ff';
      ctx.font = '24px Montserrat, sans-serif';
      ctx.fillText('Con especial cariño para:', W / 2, 580);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Cinzel, Georgia, serif';
      ctx.fillText(invitado || 'Invitado Especial', W / 2, 650, W - 160);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.fillRect(W / 2 - 140, 690, 280, 3);

      ctx.fillStyle = '#ede9fe';
      ctx.font = '28px Montserrat, sans-serif';
      const words = (mensaje || '').split(' ');
      let line = '';
      let y = 765;
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        if (ctx.measureText(testLine).width > W - 200 && i > 0) {
          ctx.fillText(line.trim(), W / 2, y);
          line = words[i] + ' ';
          y += 42;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), W / 2, y);

      ctx.fillStyle = data.theme.gold || '#e5b94c';
      ctx.font = 'bold 30px Cinzel, Georgia, serif';
      ctx.fillText(fechaTexto, W / 2, H - 150, W - 160);

      ctx.fillStyle = '#d8b4fe';
      ctx.font = '22px Montserrat, sans-serif';
      ctx.fillText(data.subtitulo + ' • ' + data.ciudad, W / 2, H - 98);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawCard(img);
    img.onerror = () => drawCard(null);
    img.src = data.media.logoUrl;
  }, [data, invitado, mensaje, fechaTexto]);

  const descargar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'invitacion-' + data.id + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-teal-300 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
        Módulo de Invitaciones
      </p>
      <h2 className="font-festiva text-3xl md:text-4xl font-bold text-yellow-300 mt-1 mb-8">
        Crear Invitación Personalizada
      </h2>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-morado rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Nombre del Invitado o Familia
            </label>
            <input
              type="text"
              value={invitado}
              onChange={(e) => setInvitado(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Mensaje de Invitación
            </label>
            <textarea
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-yellow-300 block mb-1.5">
              Fecha y Lugar
            </label>
            <input
              type="text"
              value={fechaTexto}
              onChange={(e) => setFechaTexto(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-sm text-white focus:outline-none focus:border-yellow-400"
            />
          </div>

          <button
            onClick={descargar}
            className="btn-dorado w-full py-3 rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Tarjeta PNG
          </button>
        </div>

        <div className="lg:col-span-7 flex justify-center">
          <div className="glass-morado p-4 rounded-2xl max-w-md w-full">
            <canvas
              ref={canvasRef}
              width={900}
              height={1125}
              className="w-full h-auto rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
`,

  'src/modules/AdminPanelView.jsx': `
import React, { useState } from 'react';
import { Lock, Save, RotateCcw, Plus, Trash2, Palette, Image as ImageIcon, Users } from 'lucide-react';

export default function AdminPanelView({ data, onSave, onReset }) {
  const [pinInput, setPinInput] = useState('');
  const [auth, setAuth] = useState(false);
  const [form, setForm] = useState(data);
  const [statusMsg, setStatusMsg] = useState('');
  const [nuevoDanzante, setNuevoDanzante] = useState({
    nombre: '',
    rol: 'Pampa',
    cuadrilla: 'Fila A',
    estado: 'Activo',
  });

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === (data.adminPin || '2027')) {
      setAuth(true);
      setForm(data);
    } else {
      setStatusMsg('PIN incorrecto. (Por defecto es 2027)');
    }
  };

  const handleGuardar = () => {
    onSave(form);
    setStatusMsg('✔ Cambios guardados correctamente en el portal.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const agregarDanzante = () => {
    if (!nuevoDanzante.nombre.trim()) return;
    setForm({
      ...form,
      danzantes: [
        ...form.danzantes,
        { id: Date.now(), ...nuevoDanzante },
      ],
    });
    setNuevoDanzante({ nombre: '', rol: 'Pampa', cuadrilla: 'Fila A', estado: 'Activo' });
  };

  const eliminarDanzante = (id) => {
    setForm({
      ...form,
      danzantes: form.danzantes.filter((d) => d.id !== id),
    });
  };

  if (!auth) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="glass-morado rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-yellow-400/15 border border-yellow-400/50 text-yellow-300 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-festiva text-2xl font-bold text-yellow-300">Panel de Control</h2>
          <p className="text-xs text-purple-200/80 mt-1 mb-6">
            Acceso reservado para la administración de la cuadrilla (PIN inicial: 2027)
          </p>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Ingresa el PIN de acceso"
            className="w-full px-4 py-3 rounded-xl bg-purple-950/90 border border-yellow-500/35 text-center text-white tracking-widest mb-4 focus:outline-none focus:border-yellow-400"
          />
          {statusMsg && <p className="text-xs text-rose-300 mb-3">{statusMsg}</p>}
          <button type="submit" className="btn-dorado w-full py-3 rounded-xl text-sm uppercase">
            Ingresar al Panel
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Modo Administrador</p>
          <h2 className="font-festiva text-3xl font-bold text-yellow-300">
            Panel de Control de Cuadrilla
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleGuardar}
            className="btn-dorado px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Guardar Cambios
          </button>
          <button
            onClick={() => {
              const def = onReset();
              setForm(def);
              setStatusMsg('Portal restaurado a valores base.');
            }}
            className="px-4 py-2.5 rounded-xl border border-rose-400/50 text-rose-200 text-xs uppercase flex items-center gap-1.5 hover:bg-rose-500/15"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-200 text-sm">
          {statusMsg}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-morado rounded-2xl p-6 space-y-4">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            Identidad, Fondos e Imágenes Editables
          </h3>

          <div>
            <label className="text-xs text-purple-200 block mb-1">Nombre de la Cuadrilla</label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-purple-200 block mb-1">Año Festividad</label>
              <input
                type="text"
                value={form.anioFestividad}
                onChange={(e) => setForm({ ...form, anioFestividad: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-purple-200 block mb-1">WhatsApp (+51...)</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-purple-200 block mb-1">URL del Escudo / Logo</label>
            <input
              type="text"
              value={form.media.logoUrl}
              onChange={(e) =>
                setForm({ ...form, media: { ...form.media, logoUrl: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-purple-200 block mb-1">URL del Fondo Principal (Hero)</label>
            <input
              type="text"
              value={form.media.heroBgUrl}
              onChange={(e) =>
                setForm({ ...form, media: { ...form.media, heroBgUrl: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-purple-200 block mb-1">
              URL del Programa PDF (Google Drive / servidor)
            </label>
            <input
              type="text"
              value={form.media.programaPdfUrl}
              placeholder="https://..."
              onChange={(e) =>
                setForm({ ...form, media: { ...form.media, programaPdfUrl: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
            />
          </div>
        </div>

        <div className="glass-morado rounded-2xl p-6 space-y-4">
          <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Paleta de Colores de la Cuadrilla
          </h3>
          <p className="text-xs text-purple-200/80">
            Cambia estos colores para adaptar el mismo código base a cualquier otra cofradía.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'primary', label: 'Color Principal (Morado)' },
              { key: 'primaryDark', label: 'Fondo Oscuro' },
              { key: 'gold', label: 'Dorado Bordado' },
              { key: 'accent', label: 'Acento (Turquesa)' },
            ].map((c) => (
              <div key={c.key} className="p-3 rounded-xl bg-purple-950/70 border border-purple-500/25">
                <label className="text-xs text-purple-200 block mb-2">{c.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.theme[c.key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        theme: { ...form.theme, [c.key]: e.target.value },
                      })
                    }
                    className="h-9 w-12 rounded cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-yellow-200">{form.theme[c.key]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-morado rounded-2xl p-6 space-y-5">
        <h3 className="font-festiva text-lg font-bold text-yellow-300 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Gestión de Danzantes ({form.danzantes.length})
        </h3>

        <div className="grid sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Nombre completo del danzante"
            value={nuevoDanzante.nombre}
            onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, nombre: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
          />
          <select
            value={nuevoDanzante.rol}
            onChange={(e) => setNuevoDanzante({ ...nuevoDanzante, rol: e.target.value })}
            className="px-3 py-2 rounded-lg bg-purple-950/90 border border-yellow-500/30 text-sm"
          >
            {['Caporal', 'Guiador', 'Pampa', 'Corochano', 'Turco', 'Dama', 'Abanderado'].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            onClick={agregarDanzante}
            className="btn-dorado px-4 py-2 rounded-lg text-xs uppercase flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {form.danzantes.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between p-3 rounded-xl bg-purple-950/75 border border-purple-500/25"
            >
              <div>
                <p className="text-sm font-semibold text-white">{d.nombre}</p>
                <p className="text-[11px] text-teal-300">{d.rol} • {d.cuadrilla}</p>
              </div>
              <button
                onClick={() => eliminarDanzante(d.id)}
                className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-lg"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`,

  'src/App.jsx': `
import React, { useEffect, useState } from 'react';
import { loadCuadrillaData, saveCuadrillaData, resetCuadrillaData } from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
import InicioView from './modules/InicioView';
import ProgramaView from './modules/ProgramaView';
import HistoriaView from './modules/HistoriaView';
import MayordomiaView from './modules/MayordomiaView';
import CuadrillaView from './modules/CuadrillaView';
import ActividadesView from './modules/ActividadesView';
import CatalogoView from './modules/CatalogoView';
import AdminPanelView from './modules/AdminPanelView';
import InvitacionCanvas from './canvas/InvitacionCanvas';

export default function App() {
  const [data, setData] = useState(() => loadCuadrillaData());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inicio');

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', data.theme.primary);
    root.style.setProperty('--color-primary-dark', data.theme.primaryDark);
    root.style.setProperty('--color-gold', data.theme.gold);
    root.style.setProperty('--color-accent', data.theme.accent);
    if (data.theme.magenta) {
      root.style.setProperty('--color-magenta', data.theme.magenta);
    }
    document.title = data.nombre + ' | Negritos de Huánuco';
  }, [data]);

  const handleSave = (nextData) => {
    setData(nextData);
    saveCuadrillaData(nextData);
  };

  const handleReset = () => {
    const base = resetCuadrillaData();
    setData(base);
    return base;
  };

  const renderView = () => {
    switch (activeTab) {
      case 'inicio':
        return <InicioView data={data} onNavigate={setActiveTab} />;
      case 'programa':
        return <ProgramaView data={data} />;
      case 'historia':
        return <HistoriaView data={data} />;
      case 'mayordomia':
        return <MayordomiaView data={data} />;
      case 'cuadrilla':
        return <CuadrillaView data={data} />;
      case 'actividades':
        return <ActividadesView data={data} />;
      case 'catalogo':
        return <CatalogoView data={data} />;
      case 'invitacion':
        return <InvitacionCanvas data={data} />;
      case 'admin':
        return <AdminPanelView data={data} onSave={handleSave} onReset={handleReset} />;
      default:
        return <InicioView data={data} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1">{renderView()}</main>

      <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
    </div>
  );
}
`,

  'src/main.jsx': `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './styles/theme.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Proyecto completo generado en:', ROOT);
console.log('1) Ejecuta: npm install');
console.log('2) Copia tus imágenes en public/images/:');
console.log('   - hero-cuadrilla.png');
console.log('   - logo-cuadrilla.png');
console.log('3) Ejecuta: npm run dev');
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(
  ROOT,
  '.backups',
  'parche-12-favicon-telefono-' + new Date().toISOString().replace(/[:.]/g, '-')
);

const CREADOR_NOMBRE = 'J. Vizcarra';
const CREADOR_WHATSAPP = '51989631010';
const CREADOR_TELEFONO_VISIBLE = '+51 989 631 010';
const CREADOR_CTA = '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function backupIfExists(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(BACKUP_DIR, relPath);
    ensureDir(path.dirname(backupPath));
    fs.copyFileSync(fullPath, backupPath);
  }
}

function writeFileSafe(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  ensureDir(path.dirname(fullPath));
  backupIfExists(relPath);
  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log('✔ Actualizado:', relPath);
}

// 1. Actualizar teléfono en src/config/cuadrillaConfig.js (sin tocar el resto)
const configPath = path.join(ROOT, 'src', 'config', 'cuadrillaConfig.js');
if (fs.existsSync(configPath)) {
  backupIfExists('src/config/cuadrillaConfig.js');
  let configContent = fs.readFileSync(configPath, 'utf8');
  const creadorBlock = `creador: {
    nombre: '${CREADOR_NOMBRE}',
    whatsapp: '${CREADOR_WHATSAPP}',
    telefonoVisible: '${CREADOR_TELEFONO_VISIBLE}',
    cta: '${CREADOR_CTA}',
  },`;

  if (/creador:\s*\{[\s\S]*?\},/.test(configContent)) {
    configContent = configContent.replace(/creador:\s*\{[\s\S]*?\},/, creadorBlock);
  } else {
    configContent = configContent.replace(/media:\s*\{/, creadorBlock + '\n\n  media: {');
  }
  fs.writeFileSync(configPath, configContent, 'utf8');
  console.log('✔ Teléfono actualizado en: src/config/cuadrillaConfig.js');
}

// 2. Actualizar respaldo del teléfono en AdminPanelView.jsx
const adminPath = path.join(ROOT, 'src', 'modules', 'AdminPanelView.jsx');
if (fs.existsSync(adminPath)) {
  backupIfExists('src/modules/AdminPanelView.jsx');
  let adminCode = fs.readFileSync(adminPath, 'utf8');
  if (adminCode.includes('51900000000')) {
    adminCode = adminCode.replaceAll('51900000000', CREADOR_WHATSAPP);
    fs.writeFileSync(adminPath, adminCode, 'utf8');
    console.log('✔ Teléfono por defecto actualizado en: src/modules/AdminPanelView.jsx');
  }
}

const files = {
  // Favicon de respaldo vectorial (por si aún no se copia logo-cuadrilla.png en public/images)
  'public/favicon.svg': `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="100%" stop-color="#160424"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff3b0"/>
      <stop offset="55%" stop-color="#e5b94c"/>
      <stop offset="100%" stop-color="#b57d19"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#bg)"/>
  <rect x="3" y="3" width="58" height="58" rx="12" fill="none" stroke="url(#gold)" stroke-width="2.5"/>
  <path d="M14 43L18 22L27 31L32 18L37 31L46 22L50 43Z" fill="url(#gold)"/>
  <rect x="15" y="45" width="34" height="4" rx="2" fill="url(#gold)"/>
  <circle cx="32" cy="14" r="2.5" fill="#00bfa5"/>
</svg>
`,

  // index.html con favicon, ícono móvil, color de barra y vista previa para WhatsApp
  'index.html': `
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#160424" />
    <title>Asociación Folklórica Señor de Burgos | Negritos de Huánuco</title>
    <meta
      name="description"
      content="Portal Oficial de la Asociación Folklórica Señor de Burgos - Festividad 2027 (05 al 09 de enero). Programa, Mayordomía, La Cuadrilla y Creador de Invitaciones."
    />

    <!-- Favicon (usa el escudo local y se sincroniza dinámicamente con el logo del Panel Admin) -->
    <link rel="icon" type="image/png" href="/images/logo-cuadrilla.png" />
    <link rel="alternate icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/images/logo-cuadrilla.png" />

    <!-- Vista previa al compartir el enlace por WhatsApp / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Asociación Folklórica Señor de Burgos | Festividad 2027" />
    <meta
      property="og:description"
      content="Revisa el Programa Oficial 2027 (05 al 09 de enero), Mayordomía, La Cuadrilla y crea tu Invitación personalizada para WhatsApp."
    />
    <meta property="og:image" content="https://i.imgur.com/s7kHJWr.png" />

    <!-- Fuentes Institucionales y Virreinales -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Great+Vibes&family=Montserrat:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#160424] text-white antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,

  // App.jsx: sincroniza el favicon con data.media.logoUrl en tiempo real
  'src/App.jsx': `
import React, { useEffect, useState } from 'react';
import {
  loadCuadrillaData,
  subscribeCuadrillaCloud,
  saveCuadrillaDataCloud,
  resetCuadrillaDataCloud,
} from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
import { CapaInferior, CapaFrente } from './ui/CapasEscenario';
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
  const [cloudStatus, setCloudStatus] = useState({
    state: 'conectando',
    message: 'Conectando a Firebase...',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inicio');

  useEffect(() => {
    const unsubscribe = subscribeCuadrillaCloud(
      (cloudData) => setData(cloudData),
      (status) => setCloudStatus(status)
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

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

  // Favicon dinámico: aplica automáticamente el escudo de la cuadrilla (o fallback SVG si falla)
  useEffect(() => {
    const logo = data.media?.logoUrl;
    if (!logo) return;

    const applyFavicon = (href, type) => {
      let link = document.querySelector("link[rel='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      if (type) link.type = type;
      link.href = href;

      let apple = document.querySelector("link[rel='apple-touch-icon']");
      if (!apple) {
        apple = document.createElement('link');
        apple.rel = 'apple-touch-icon';
        document.head.appendChild(apple);
      }
      apple.href = href;
    };

    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => {
      const mime = logo.startsWith('data:image/webp')
        ? 'image/webp'
        : logo.startsWith('data:image/jpeg')
        ? 'image/jpeg'
        : 'image/png';
      applyFavicon(logo, mime);
    };
    probe.onerror = () => {
      applyFavicon('/favicon.svg', 'image/svg+xml');
    };
    probe.src = logo;
  }, [data.media?.logoUrl]);

  const handleSave = async (nextData) => {
    setData(nextData);
    return await saveCuadrillaDataCloud(nextData);
  };

  const handleReset = async () => {
    const { data: base, res } = await resetCuadrillaDataCloud();
    setData(base);
    return { data: base, res };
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
        return (
          <AdminPanelView
            data={data}
            cloudStatus={cloudStatus}
            onSave={handleSave}
            onReset={handleReset}
          />
        );
      default:
        return <InicioView data={data} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <CapaInferior media={data.media} />

      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1 relative z-10">{renderView()}</main>
      <div className="relative z-10">
        <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
      </div>

      <CapaFrente media={data.media} />
    </div>
  );
}
`,

  // Footer.jsx con tu número real +51 989 631 010
  'src/ui/Footer.jsx': `
import React from 'react';
import { ShieldCheck, Sparkles, MessageCircle, Phone, Code2 } from 'lucide-react';

function formatPhoneDisplay(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 11 && digits.startsWith('51')) {
    return '+51 ' + digits.slice(2, 5) + ' ' + digits.slice(5, 8) + ' ' + digits.slice(8);
  }
  if (digits.length === 9) {
    return '+51 ' + digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
  }
  return raw || '+51 989 631 010';
}

function buildCreatorWaPhone(raw) {
  const digits = (raw || '').replace(/\\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) return '51' + digits;
  return digits || '51989631010';
}

export default function Footer({ data, onOpenAdmin }) {
  const creadorNombre = data.creador?.nombre || 'J. Vizcarra';
  const rawFromData = data.creador?.whatsapp;
  const creadorRaw =
    !rawFromData || rawFromData === '51900000000' ? '51989631010' : rawFromData;
  const creadorWaPhone = buildCreatorWaPhone(creadorRaw);
  const creadorDisplay = formatPhoneDisplay(creadorRaw);
  const creadorCta =
    data.creador?.cta || '¿Quieres una web así para tu cuadrilla? Contáctanos aquí';

  const mensajeCotizacion = encodeURIComponent(
    'Hola ' +
      creadorNombre +
      ', vi la página web de ' +
      (data.nombre || 'la cuadrilla') +
      ' y me gustaría cotizar una web para mi cuadrilla de Negritos de Huánuco.'
  );

  const creadorWaHref =
    'https://api.whatsapp.com/send?phone=' + creadorWaPhone + '&text=' + mensajeCotizacion;

  return (
    <footer className="mt-16 border-t border-yellow-500/25 bg-[#11031c]/95 backdrop-blur-md pb-20 md:pb-12">
      <div className="borde-arcoiris-dorado opacity-75" />

      {/* Bloque institucional de la cuadrilla */}
      <div className="max-w-7xl mx-auto px-4 pt-9 pb-7 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <img
            src={data.media.logoUrl}
            alt="Escudo"
            referrerPolicy="no-referrer"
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
            className="px-3 py-1.5 rounded-md border border-yellow-500/30 hover:border-yellow-400 text-yellow-300 flex items-center gap-1.5 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Administración
          </button>
        </div>
      </div>

      {/* Franja de Créditos y Contacto Comercial */}
      <div className="border-t border-yellow-500/20 bg-[#0b0114]/90">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-yellow-300 flex items-center justify-center sm:justify-start gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-teal-300" />
              Creado por <span className="font-festiva tracking-wide">{creadorNombre}</span>
            </p>
            <p className="text-[11px] sm:text-xs text-purple-200/80">
              {creadorCta}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={'tel:+' + creadorWaPhone}
              className="px-3.5 py-2 rounded-xl border border-yellow-500/35 bg-purple-950/75 hover:border-yellow-400 text-yellow-200 text-xs font-semibold flex items-center gap-1.5 transition no-underline"
            >
              <Phone className="w-3.5 h-3.5 text-teal-300" />
              {creadorDisplay}
            </a>

            <a
              href={creadorWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition no-underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
`,

  // storageService.js: migra automáticamente si quedó guardado el número 51900000000 en Firebase
  'src/services/storageService.js': `
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_CUADRILLA_CONFIG } from '../config/cuadrillaConfig';
import { db, IS_FIREBASE_READY, PORTAL_ID } from '../config/firebaseConfig';

const STORAGE_KEY = 'cuadrilla_burgos_data_v6';
const CLOUD_ASSET_MARKER = '__CLOUD_ASSET__';
const MEDIA_KEYS = [
  'logoUrl',
  'heroBgUrl',
  'pageBgDesktopUrl',
  'capaFrenteDesktopUrl',
  'pageBgMobileUrl',
  'capaFrenteMobileUrl',
  'invitacionBgUrl',
  'invitacionBg1Url',
  'invitacionBg2Url',
  'invitacionBg3Url',
];

function mergeWithDefaults(partial = {}) {
  const incomingMedia = partial.media || {};
  const mergedMedia = { ...DEFAULT_CUADRILLA_CONFIG.media, ...incomingMedia };

  if (!incomingMedia.pageBgDesktopUrl) {
    mergedMedia.pageBgDesktopUrl = DEFAULT_CUADRILLA_CONFIG.media.pageBgDesktopUrl;
  }
  if (!incomingMedia.capaFrenteDesktopUrl) {
    mergedMedia.capaFrenteDesktopUrl = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteDesktopUrl;
  }
  if (!incomingMedia.pageBgMobileUrl) {
    mergedMedia.pageBgMobileUrl = DEFAULT_CUADRILLA_CONFIG.media.pageBgMobileUrl;
  }
  if (!incomingMedia.capaFrenteMobileUrl) {
    mergedMedia.capaFrenteMobileUrl = DEFAULT_CUADRILLA_CONFIG.media.capaFrenteMobileUrl;
  }

  if (!incomingMedia.invitacionBg1Url) {
    mergedMedia.invitacionBg1Url =
      incomingMedia.invitacionBgUrl || DEFAULT_CUADRILLA_CONFIG.media.invitacionBg1Url;
  }
  if (!incomingMedia.invitacionBg2Url) {
    mergedMedia.invitacionBg2Url = DEFAULT_CUADRILLA_CONFIG.media.invitacionBg2Url;
  }
  if (!incomingMedia.invitacionBg3Url) {
    mergedMedia.invitacionBg3Url = DEFAULT_CUADRILLA_CONFIG.media.invitacionBg3Url;
  }

  const mergedCreador = {
    ...(DEFAULT_CUADRILLA_CONFIG.creador || {}),
    ...(partial.creador || {}),
  };

  // Reemplazar automáticamente si quedó guardado el número de prueba anterior
  if (!mergedCreador.whatsapp || mergedCreador.whatsapp === '51900000000') {
    mergedCreador.whatsapp = '51989631010';
    mergedCreador.telefonoVisible = '+51 989 631 010';
  }

  return {
    ...DEFAULT_CUADRILLA_CONFIG,
    ...partial,
    creador: mergedCreador,
    media: mergedMedia,
    theme: { ...DEFAULT_CUADRILLA_CONFIG.theme, ...(partial.theme || {}) },
  };
}

export function loadCuadrillaData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUADRILLA_CONFIG;
    return mergeWithDefaults(JSON.parse(raw));
  } catch (err) {
    console.warn('No se pudo leer caché local, usando base:', err);
    return DEFAULT_CUADRILLA_CONFIG;
  }
}

export function saveCuadrillaDataLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Caché local llena (se mantiene respaldo en Firebase):', err.message);
  }
}

async function resolveCloudAssets(mergedData) {
  const media = { ...mergedData.media };
  const tasks = MEDIA_KEYS.map(async (key) => {
    if (media[key] === CLOUD_ASSET_MARKER) {
      try {
        const assetRef = doc(db, 'portales_assets', PORTAL_ID + '_' + key);
        const assetSnap = await getDoc(assetRef);
        if (assetSnap.exists() && assetSnap.data().dataUrl) {
          media[key] = assetSnap.data().dataUrl;
        } else {
          media[key] = DEFAULT_CUADRILLA_CONFIG.media[key] || '';
        }
      } catch (err) {
        console.warn('No se pudo cargar imagen ' + key + ':', err);
        media[key] = DEFAULT_CUADRILLA_CONFIG.media[key] || '';
      }
    }
  });

  await Promise.all(tasks);
  return { ...mergedData, media };
}

export function subscribeCuadrillaCloud(onData, onStatus) {
  if (!IS_FIREBASE_READY) {
    onStatus?.({ state: 'local', message: 'Modo local (Firebase no configurado)' });
    return () => {};
  }

  onStatus?.({ state: 'conectando', message: 'Conectando a Firebase...' });
  const portalRef = doc(db, 'portales', PORTAL_ID);

  return onSnapshot(
    portalRef,
    async (snap) => {
      try {
        if (!snap.exists()) {
          await saveCuadrillaDataCloud(DEFAULT_CUADRILLA_CONFIG);
          onData(DEFAULT_CUADRILLA_CONFIG);
          onStatus?.({
            state: 'conectado',
            message: 'Firebase conectado (base inicial creada)',
          });
          return;
        }

        const rawCloud = snap.data();
        const merged = mergeWithDefaults(rawCloud);
        const resolved = await resolveCloudAssets(merged);
        saveCuadrillaDataLocal(resolved);
        onData(resolved);
        onStatus?.({
          state: 'conectado',
          message: 'Sincronizado en tiempo real con Firebase',
        });
      } catch (err) {
        console.error('Error procesando snapshot de Firebase:', err);
        onStatus?.({
          state: 'error',
          message: 'Error al leer datos de Firebase: ' + err.message,
        });
      }
    },
    (err) => {
      console.error('Error en listener de Firestore:', err);
      const isPerm = err.code === 'permission-denied';
      onStatus?.({
        state: 'error',
        message: isPerm
          ? 'Permiso denegado en Firestore. Revisa las Reglas en Firebase Console.'
          : 'Sin conexión a Firestore (' + (err.code || err.message) + ')',
      });
    }
  );
}

export async function saveCuadrillaDataCloud(data) {
  saveCuadrillaDataLocal(data);

  if (!IS_FIREBASE_READY) {
    return { ok: true, mode: 'local' };
  }

  try {
    const cleanMedia = { ...(data.media || {}) };
    const assetWrites = [];

    for (const key of MEDIA_KEYS) {
      const val = cleanMedia[key];
      if (typeof val === 'string' && val.startsWith('data:image/')) {
        if (val.length > 900000) {
          return {
            ok: false,
            error:
              'Una imagen supera el límite seguro de Firestore. Sube una imagen más ligera o usa una URL.',
          };
        }
        const assetRef = doc(db, 'portales_assets', PORTAL_ID + '_' + key);
        assetWrites.push(
          setDoc(assetRef, {
            portalId: PORTAL_ID,
            key,
            dataUrl: val,
            updatedAt: serverTimestamp(),
          })
        );
        cleanMedia[key] = CLOUD_ASSET_MARKER;
      }
    }

    if (assetWrites.length > 0) {
      await Promise.all(assetWrites);
    }

    const portalRef = doc(db, 'portales', PORTAL_ID);
    const payload = {
      ...data,
      media: cleanMedia,
      updatedAt: serverTimestamp(),
    };

    await setDoc(portalRef, payload, { merge: true });
    return { ok: true, mode: 'firebase' };
  } catch (err) {
    console.error('Error guardando en Firebase:', err);
    if (err.code === 'permission-denied') {
      return {
        ok: false,
        error:
          'Firebase rechazó la escritura (permission-denied). Actualiza las Reglas de Firestore en Firebase Console.',
      };
    }
    return {
      ok: false,
      error: 'Error al guardar en Firebase: ' + (err.message || err.code),
    };
  }
}

export async function resetCuadrillaDataCloud() {
  localStorage.removeItem(STORAGE_KEY);
  const res = await saveCuadrillaDataCloud(DEFAULT_CUADRILLA_CONFIG);
  return { data: DEFAULT_CUADRILLA_CONFIG, res };
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  writeFileSafe(relPath, content);
}

console.log('\n✅ Parche 12 aplicado: Teléfono +51 989 631 010 (J. Vizcarra) y Favicon dinámico listos.');
console.log('👉 Recarga con Ctrl + F5 para que el navegador actualice el favicon en la pestaña.');
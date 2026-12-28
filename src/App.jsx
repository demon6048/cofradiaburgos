import React, { useEffect, useRef, useState } from 'react';
import {
  loadCuadrillaData,
  subscribeCuadrillaCloud,
  saveCuadrillaDataCloud,
  resetCuadrillaDataCloud,
} from './services/storageService';
import Preloader from './ui/Preloader';
import Navbar from './ui/Navbar';
import Footer from './ui/Footer';
import ReproductorFlotante from './ui/ReproductorFlotante';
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

  // Audio persistente de Adoración (sigue sonando cuando se abre el telón)
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const musicaSrc = data.media?.musicaUrl || '/audio/adoracion.mp3';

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

  // Favicon dinámico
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

  // Iniciar música sincronizada al gesto del usuario en el telón de precarga
  const iniciarMusicaAdoracion = () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError(false);
    el.volume = 0.78;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError(true);
        });
    }
  };

  const toggleMusica = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      iniciarMusicaAdoracion();
    }
  };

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
      {/* Elemento de audio global (no se corta al cerrarse la precarga) */}
      <audio
        ref={audioRef}
        src={musicaSrc}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAudioError(true);
        }}
        onEnded={() => {
          setIsPlaying(false);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
      />

      <CapaInferior media={data.media} />

      {loading && (
        <Preloader
          data={data}
          onStartWithMusic={iniciarMusicaAdoracion}
          onFinish={() => setLoading(false)}
        />
      )}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1 relative z-10">{renderView()}</main>
      <div className="relative z-10">
        <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
      </div>

      <CapaFrente media={data.media} />

      {!loading && (
        <ReproductorFlotante
          isPlaying={isPlaying}
          titulo={data.media?.musicaTitulo}
          audioError={audioError}
          onToggle={toggleMusica}
        />
      )}
    </div>
  );
}

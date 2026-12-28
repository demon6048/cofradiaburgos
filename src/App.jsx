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
      {data.media.pageBgUrl && (
        <div
          className="fixed inset-0 -z-10 bg-cover bg-center bg-fixed pointer-events-none transition-opacity duration-500"
          style={{
            backgroundImage: 'url(' + data.media.pageBgUrl + ')',
            opacity: data.media.pageBgOpacity ?? 0.22,
          }}
        />
      )}
      <div
        className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top, var(--color-primary) 0%, var(--color-primary-dark) 68%)',
        }}
      />

      {loading && <Preloader data={data} onFinish={() => setLoading(false)} />}

      <Navbar data={data} activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="flex-1">{renderView()}</main>

      <Footer data={data} onOpenAdmin={() => setActiveTab('admin')} />
    </div>
  );
}

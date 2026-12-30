import { lazy, Suspense } from 'react';
import { Link, Routes, Route, useLocation } from "react-router-dom";
import { FiArrowRight } from 'react-icons/fi';
import Home from './pages/Home';
import ProyectosColombia from './pages/ProyectosColombia';
import ProyectosUSA from './pages/ProyectosUSA';
import TodosLosProyectos from "./pages/TodosLosProyectos";
import ScrollToTop from './components/ScrollToTop';
import AnnouncementModal from './components/AnnouncementModal';
import useAnnouncementModal from './hooks/useAnnouncementModal';
import { useIdioma } from './context/IdiomaContext';
import anuncioValleSereno from './assets/anuncios/valle-sereno.webp';
import Nosotros from "./pages/Nosotros";
import Propiedades from "./pages/Propiedades";
import PropiedadCategoria from "./pages/PropiedadCategoria";
import { valleSereno } from './utils/proyectos';

const Contactanos = lazy(() => import('./pages/Contactanos'));
const InfoRinconLago = lazy(() => import('./pages/InfoRinconLago'));
const InfoCoralMole = lazy(() => import('./pages/InfoCoralMole'));
const InfoMarbella = lazy(() => import('./pages/InfoMarbella'));
const InfoSanMiguel = lazy(() => import('./pages/InfoSanMiguel'));
const InfoPuertasSol = lazy(() => import('./pages/InfoPuertasSol'));
const InfoCanaDulce = lazy(() => import('./pages/InfoCanaDulce'));
const InfoPalmerasItalia = lazy(() => import('./pages/InfoPalmerasItalia'));
const InfoCanaBrava = lazy(() => import('./pages/InfoCanaBrava'));
const CasaUsaPrimera = lazy(() => import('./pages/CasaUsaPrimera'));
const CasaUsaSegunda = lazy(() => import('./pages/CasaUsaSegunda'));
const TerrenosFuturos = lazy(() => import('./pages/TerrenosFuturos'));
const CasasLujo = lazy(() => import('./pages/CasasLujo'));
const InfoValleSereno = lazy(() => import('./pages/InfoValleSereno'));
const CalculadoraValleSereno = lazy(() => import('./pages/CalculadoraValleSereno'));

export default function App() {
  const { t } = useIdioma();
  const { pathname } = useLocation();
  const routePath = pathname.replace(/\/$/, '');
  const skipAnnouncement = routePath === '/valle-sereno' || routePath === '/valle-sereno/calculadora' || routePath === '/contactanos';
  const anuncio = t.anuncio_valle_sereno;
  const announcementModal = useAnnouncementModal('valle-sereno', {
    imageUrl: anuncioValleSereno,
    oncePerSession: true,
    showOnFirstVisit: !skipAnnouncement,
  });

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contactanos" element={(
          <Suspense fallback={null}>
            <Contactanos />
          </Suspense>
        )} />
        <Route path="/todos-los-proyectos" element={<TodosLosProyectos />} />
        <Route path="/proyectos-colombia" element={<ProyectosColombia />} />
        <Route path="/proyectos-usa" element={<ProyectosUSA />} />
        <Route path="/rincon-del-lago" element={(
          <Suspense fallback={null}>
            <InfoRinconLago />
          </Suspense>
        )} />
        <Route path="/coral-mall" element={(
          <Suspense fallback={null}>
            <InfoCoralMole />
          </Suspense>
        )} />
        <Route path="/cana-brava" element={(
          <Suspense fallback={null}>
            <InfoCanaBrava />
          </Suspense>
        )} />
        <Route path="/palmeras-italia" element={(
          <Suspense fallback={null}>
            <InfoPalmerasItalia />
          </Suspense>
        )} />
        <Route path="/cana-dulce" element={(
          <Suspense fallback={null}>
            <InfoCanaDulce />
          </Suspense>
        )} />
        <Route path="/puertas-sol" element={(
          <Suspense fallback={null}>
            <InfoPuertasSol />
          </Suspense>
        )} />
        <Route path="/san-miguel" element={(
          <Suspense fallback={null}>
            <InfoSanMiguel />
          </Suspense>
        )} />
        <Route path="/valle-sereno" element={(
          <Suspense fallback={null}>
            <InfoValleSereno />
          </Suspense>
        )} />
        <Route path="/valle-sereno/calculadora" element={(
          <Suspense fallback={null}>
            <CalculadoraValleSereno />
          </Suspense>
        )} />
        <Route path="/casa-usa-primera" element={(
          <Suspense fallback={null}>
            <CasaUsaPrimera />
          </Suspense>
        )} />
        <Route path="/casa-usa-segunda" element={(
          <Suspense fallback={null}>
            <CasaUsaSegunda />
          </Suspense>
        )} />
        <Route path="/casas-lujo" element={(
          <Suspense fallback={null}>
            <CasasLujo />
          </Suspense>
        )} />
        <Route path="/propiedades" element={<Propiedades />} />
        <Route path="/propiedades/apartamentos" element={<PropiedadCategoria categorySlug="apartamentos" />} />
        <Route path="/propiedades/lotes" element={<PropiedadCategoria categorySlug="lotes" />} />
        <Route path="/quintas-marbella" element={(
          <Suspense fallback={null}>
            <InfoMarbella />
          </Suspense>
        )} />
        <Route path="/terrenos-construccion" element={(
          <Suspense fallback={null}>
            <TerrenosFuturos />
          </Suspense>
        )} />
        <Route path="/nosotros" element={<Nosotros />} />
      </Routes>
      
      <AnnouncementModal
        isOpen={announcementModal.isOpen && !skipAnnouncement}
        onClose={announcementModal.closeModal}
        title=""
        message=""
        label={anuncio.titulo}
        imageUrl={anuncioValleSereno}
        imageAlt={anuncio.imagen_alt}
        closeLabel={anuncio.cerrar}
        showLogo={false}
        size="wide"
      >
        <Link className="announcement-action" to={valleSereno.enlace} onClick={announcementModal.closeModal}>
          {anuncio.ver_proyecto}
          <FiArrowRight className="announcement-action-icon" aria-hidden="true" />
        </Link>
      </AnnouncementModal>
      
      <ScrollToTop />
    </>
  );
}

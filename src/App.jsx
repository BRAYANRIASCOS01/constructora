import { lazy, Suspense } from 'react';
import { Link, Routes, Route, useLocation } from "react-router-dom";
import { FiArrowRight } from 'react-icons/fi';
import Home from './pages/Home';
import ProyectosColombia from './pages/ProyectosColombia';
import ProyectosUSA from './pages/ProyectosUSA';
import InfoCoralMole from "./pages/InfoCoralMole";
import InfoCanaBrava from "./pages/InfoCanaBrava";
import InfoPalmerasItalia from "./pages/InfoPalmerasItalia";
import InfoCanaDulce from "./pages/InfoCanaDulce";
import InfoPuertasSol from "./pages/InfoPuertasSol";
import CasaUsaPrimera from "./pages/CasaUsaPrimera";
import CasaUsaSegunda from './pages/CasaUsaSegunda';
import CasasLujo from './pages/CasasLujo';
import TodosLosProyectos from "./pages/TodosLosProyectos";
import ScrollToTop from './components/ScrollToTop';
import AnnouncementModal from './components/AnnouncementModal';
import useAnnouncementModal from './hooks/useAnnouncementModal';
import { useIdioma } from './context/IdiomaContext';
import anuncioValleSereno from './assets/anuncios/valle-sereno.webp';
import InfoMarbella from "./pages/InfoMarbella";
import TerrenosFuturos from "./pages/TerrenosFuturos";
import Nosotros from "./pages/Nosotros";
import Propiedades from "./pages/Propiedades";
import PropiedadCategoria from "./pages/PropiedadCategoria";
import { valleSereno } from './utils/proyectos';

const Contactanos = lazy(() => import('./pages/Contactanos'));
const InfoRinconLago = lazy(() => import('./pages/InfoRinconLago'));
const InfoSanMiguel = lazy(() => import('./pages/InfoSanMiguel'));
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
        <Route path="/coral-mall" element={<InfoCoralMole />} />
        <Route path="/cana-brava" element={<InfoCanaBrava/>} />
        <Route path="/palmeras-italia" element={<InfoPalmerasItalia/>} />
        <Route path="/cana-dulce" element={<InfoCanaDulce/>} />
        <Route path="/puertas-sol" element={<InfoPuertasSol/>} />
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
        <Route path="/casa-usa-primera" element={<CasaUsaPrimera/>} />
        <Route path="/casa-usa-segunda" element={<CasaUsaSegunda/>} />
        <Route path="/casas-lujo" element={<CasasLujo/>} />
        <Route path="/propiedades" element={<Propiedades />} />
        <Route path="/propiedades/apartamentos" element={<PropiedadCategoria categorySlug="apartamentos" />} />
        <Route path="/propiedades/lotes" element={<PropiedadCategoria categorySlug="lotes" />} />
        <Route path="/quintas-marbella" element={<InfoMarbella/>} />
        <Route path="/terrenos-construccion" element={<TerrenosFuturos/>} />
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

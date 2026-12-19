import { lazy, Suspense, useEffect } from 'react';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import Slider from '../components/Slider';
import DetallesProyecto from '../components/DetallesProyecto';
import UbicacionMaps from '../components/UbicacionMaps';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import fotoAerea from '../assets/valle-sereno-aerea.webp';
import '../styles/InfoValleSereno.css';

const diapositivas = [{
  id: 'valle-sereno-aerea',
  image: fotoAerea,
  title: 'slide1_title',
  subtitle: 'slide1_subtitle',
}];

const mapaValleSereno = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7966.928037465635!2d-76.5476964!3d3.234094!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e309d003fcd92f7%3A0xce4aa6f07db22e85!2sValle%20Sereno!5e0!3m2!1ses-419!2sco!4v1796350669955!5m2!1ses-419!2sco';

const MapaInteractivoValleSereno = import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT
  ? lazy(() => import('../../prototipos/valle-sereno/ValleSerenoPreview'))
  : null;

export default function InfoValleSereno() {
  const { t } = useIdioma();
  const video = t.videos?.valle_sereno?.video_principal;

  useEffect(() => {
    if (!MapaInteractivoValleSereno || window.location.hash !== '#mapa-interactivo') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  return (
    <>
      <Header />
      <BreadcrumbSimple />
      <main className="info-valle-sereno">
        <section id="inicio" className="valle-sereno-portada">
          <Slider contenido={diapositivas} namespace="valle_sereno" />
        </section>
        {MapaInteractivoValleSereno && (
          <Suspense fallback={null}>
            <MapaInteractivoValleSereno embedded />
          </Suspense>
        )}
        <DetallesProyecto id="valle_sereno" videoId={video?.id} videoTitulo={video?.titulo} />
        <section id="ubicacion" className="ubicacion-maps">
          <UbicacionMaps mapSrc={mapaValleSereno} title={`${t.textMapa.titulo} · ${t.valle_sereno_detalle.titulo}`} />
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}

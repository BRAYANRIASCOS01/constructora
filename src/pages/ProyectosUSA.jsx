import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import ProjectCatalog from '../components/ProjectCatalog';
import Expertos from '../components/Expertos';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import agentes from '../utils/expertos';
import '../styles/TodosLosProyectos.css';

const asesores = ['yulei', 'wiliam']
  .map((clave) => agentes.find((agente) => agente.clave === clave))
  .filter(Boolean);

export default function ProyectosUSA() {
  const { t } = useIdioma();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.key]);

  return (
    <div className="todos-proyectos-container catalog-page">
      <Header />
      <div className="catalog-breadcrumb">
        <BreadcrumbSimple />
      </div>
      <ProjectCatalog
        key={location.key}
        lockedCountry="usa"
        navigationFilters={location.state?.filtros}
        previousPath="/proyectos-usa"
        headingCopy={{
          eyebrow: t.catalogo.usaEyebrow,
          title: t.catalogo.usaTitle,
          intro: t.catalogo.usaIntro,
        }}
      />
      <Expertos listaFiltrada={asesores} sectionId="expertos" />
      <div id="contactanos" className="footer-section">
        <Footer />
      </div>
      <WhatsAppFloat />
    </div>
  );
}

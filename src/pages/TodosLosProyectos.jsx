import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import ProjectCatalog from '../components/ProjectCatalog';
import Footer from '../components/Footer';
import Expertos from '../components/Expertos';
import WhatsAppFloat from '../components/WhatsAppFloat';
import agentes from '../utils/expertos';
import '../styles/TodosLosProyectos.css';

const advisors = ['lina', 'ludivia', 'sofia', 'yulei']
  .map((clave) => agentes.find((agente) => agente.clave === clave))
  .filter(Boolean);

export default function TodosLosProyectos() {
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
      <ProjectCatalog key={location.key} navigationFilters={location.state?.filtros} />
      <Expertos listaFiltrada={advisors} sectionId="expertos" />
      <div id="contactanos" className="footer-section">
        <Footer />
      </div>
      <WhatsAppFloat />
    </div>
  );
}

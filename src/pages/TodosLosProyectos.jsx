import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaBuilding, FaUsers, FaEnvelope } from 'react-icons/fa';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import ProjectCatalog from '../components/ProjectCatalog';
import Footer from '../components/Footer';
import Expertos from '../components/Expertos';
import ContactoCTA from '../components/ContactoCTA';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import { getNavigationMarker } from '../utils/navigation';
import agentes from '../utils/expertos';
import '../styles/TodosLosProyectos.css';

const advisors = agentes.filter(({ clave }) => ['yulei', 'sofia', 'ludivia', 'lina'].includes(clave));

function goToSection(event, id) {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function TodosLosProyectos() {
  const { t } = useIdioma();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('inicio');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.key]);

  useEffect(() => {
    function handleScroll() {
      const marker = getNavigationMarker();
      const active = ['contactanos', 'expertos'].find(id =>
        document.getElementById(id)?.getBoundingClientRect().top <= marker
      );
      setActiveSection(active || 'inicio');
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = (
    <ul className="nav-items">
      <li><Link to="/"><span className="nav-icon"><FaHome /></span><span className="nav-text">{t.header.inicio}</span></Link></li>
      <li><Link to="/proyectos-colombia"><span className="nav-icon"><FaBuilding /></span><span className="nav-text">{t.proyectos.colombia}</span></Link></li>
      <li><Link to="/proyectos-usa"><span className="nav-icon"><FaBuilding /></span><span className="nav-text">{t.proyectos.usa}</span></Link></li>
      <li className={activeSection === 'expertos' ? 'active' : ''}>
        <a href="#expertos" onClick={event => goToSection(event, 'expertos')}>
          <span className="nav-icon"><FaUsers /></span><span className="nav-text">{t.header.nosotros}</span>
        </a>
      </li>
      <li data-header-contact className={activeSection === 'contactanos' ? 'active' : ''}>
        <a href="#contactanos" onClick={event => goToSection(event, 'contactanos')}>
          <span className="nav-icon"><FaEnvelope /></span><span className="nav-text">{t.header.contactanos}</span>
        </a>
      </li>
    </ul>
  );

  return (
    <div className="todos-proyectos-container catalog-page">
      <Header customNavItems={navItems} showDefaultNav={false} />
      <div className="catalog-breadcrumb"><BreadcrumbSimple /></div>
      <ProjectCatalog key={location.key} navigationFilters={location.state?.filtros} />
      <div id="expertos" className="expertos-section-todos">
        <Expertos listaFiltrada={advisors} />
      </div>
      <ContactoCTA />
      <section id="contactanos" className="footer-section"><Footer /></section>
      <WhatsAppFloat />
    </div>
  );
}

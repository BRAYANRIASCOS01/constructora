import React, { useEffect, useCallback } from 'react';
import { useLocation } from "react-router-dom";
import Header from '../components/Header';
import HomeHero from '../components/HomeHero';
import SearchFilters from '../components/SearchFilters';
import AmbitoAccion from '../components/AmbitoAccion';
import OngoingProjects, { CompletedProjects } from '../components/OngoingProjects';
import '../styles/ProyectosEnMarcha.css';
import RendersDestacados from '../components/RendersDestacados';
import ProyectosEntregados from '../components/ProyectosEntregados';
import Expertos from '../components/Expertos';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import StatsSection from '../components/StatsSection';
import '../styles/Home.css';
import agentes from '../utils/expertos';

export default function Home() {
  const location = useLocation();
   const nombresDeseados = ['ludivia','lina','sofia'];

    const asesores = agentes.filter(({ clave }) =>
    nombresDeseados.includes(clave)
    );

  // Optimized scroll handling with useCallback
  const handleScrollToSection = useCallback((sectionId) => {
    const seccion = document.getElementById(sectionId);
    if (seccion) {
      seccion.scrollIntoView({ 
        behavior: "smooth",
        block: "start"
      });
    }
  }, []);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ 
      top: 0, 
      behavior: "smooth" 
    });
  }, []);

  // Navigation and scroll effects
  useEffect(() => {
    const { seccionDestino, scrollToTop } = location.state || {};

    if (scrollToTop) {
      setTimeout(handleScrollToTop, 200);
    }

    if (seccionDestino) {
      setTimeout(() => handleScrollToSection(seccionDestino), 100);
    }
  }, [location.state, handleScrollToSection, handleScrollToTop]);

  // Auto scroll to top on mount (only if no specific destination)
  useEffect(() => {
    const hasSpecificDestination = location.state?.seccionDestino || location.state?.scrollToTop;
    
    if (!hasSpecificDestination) {
      handleScrollToTop();
    }
  }, [handleScrollToTop, location.state]);

  return (
    <div className="home-container" role="main">
      {/* Header */}
      <Header />
      
      <HomeHero />

     

      <AmbitoAccion />

      <OngoingProjects />

      {/* Statistics Section */}
      <section 
        id="stats" 
        className="section-stats"
        aria-label="Estadísticas de la empresa"
      >
        <StatsSection />
      </section>

      <CompletedProjects />

      {/* Experts Section */}
      <section 
        id="expertos" 
        className="section-expertos"
        aria-label="Nuestro equipo de expertos"
      >
        <div className="section-container">
          <Expertos  listaFiltrada={asesores} />
        </div>
      </section>

      {/* Footer Section */}
      <footer 
        id="contactanos" 
        className="footer-section"
        role="contentinfo"
        aria-label="Información de contacto y pie de página"
      >
        <Footer />
      </footer>

      {/* Floating WhatsApp Button */}
      <WhatsAppFloat />
    </div>
  );
}

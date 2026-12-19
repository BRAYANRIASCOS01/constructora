import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiMapPin } from 'react-icons/fi';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import luxuryPhoto from '../assets/Casas_de_Lujo/IMG_20200130_115403.webp';
import '../styles/Propiedades.css';

export default function Propiedades() {
  const { t } = useIdioma();
  const copy = t.propiedades_page;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="propiedades-route">
      <Header />
      <div className="catalog-breadcrumb">
        <BreadcrumbSimple />
      </div>

      <main className="propiedades-page">
        <section className="propiedades-hero">
          <div className="propiedades-container">
            <header className="propiedades-header">
              <div>
                <p className="propiedades-eyebrow">
                  <span className="propiedades-eyebrow__dash" aria-hidden="true" />
                  <span>{copy.eyebrow}</span>
                </p>
                <h1>{copy.title}</h1>
              </div>
              <p className="propiedades-intro">{copy.intro}</p>
            </header>

            <article className="propiedades-card">
              <div className="propiedades-card__media">
                <img src={luxuryPhoto} alt={copy.featured_img_alt} loading="eager" decoding="async" />
              </div>

              <div className="propiedades-card__body">
                <p className="propiedades-card__tag">{copy.featured_tag}</p>
                <h2>{copy.featured_title}</h2>
                <p className="propiedades-card__desc">{copy.featured_desc}</p>
                <p className="propiedades-card__location">
                  <FiMapPin aria-hidden="true" />
                  <span>{copy.featured_location}</span>
                </p>
                <Link className="propiedades-cta" to="/casas-lujo" state={{ scrollToTop: true }}>
                  <span>{copy.featured_cta}</span>
                  <FiArrowRight aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className="propiedades-projects-band">
          <div className="propiedades-container propiedades-projects-band__inner">
            <div>
              <p className="propiedades-eyebrow">
                <span className="propiedades-eyebrow__dash" aria-hidden="true" />
                <span>{copy.projects_eyebrow}</span>
              </p>
              <h2>{copy.projects_title}</h2>
              <p className="propiedades-projects-band__desc">{copy.projects_desc}</p>
            </div>
            <Link className="propiedades-cta propiedades-cta--outline" to="/todos-los-proyectos" state={{ scrollToTop: true }}>
              <span>{copy.projects_cta}</span>
              <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <div id="contactanos" className="footer-section">
        <Footer />
      </div>
      <WhatsAppFloat />
    </div>
  );
}

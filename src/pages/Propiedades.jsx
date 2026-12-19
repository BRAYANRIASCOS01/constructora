import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock, FiMapPin } from 'react-icons/fi';
import { LuBuilding2, LuMap } from 'react-icons/lu';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import { propertyCategories } from '../utils/propiedades';
import '../styles/Propiedades.css';

const UPCOMING_ICONS = {
  apartamentos: LuBuilding2,
  lotes: LuMap,
};

export default function Propiedades() {
  const { t } = useIdioma();
  const copy = t.propiedades_page;
  const featured = propertyCategories.find((category) => category.id === 'casas-lujo');
  const upcoming = propertyCategories.filter((category) => category.status === 'comingSoon');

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

            {featured && (
              <article className="propiedades-card">
                <div className="propiedades-card__media">
                  <img src={featured.photo} alt={copy.featured_img_alt} loading="eager" decoding="async" />
                </div>

                <div className="propiedades-card__body">
                  <p className="propiedades-card__tag">{copy.featured_tag}</p>
                  <h2>{copy.featured_title}</h2>
                  <p className="propiedades-card__desc">{copy.featured_desc}</p>
                  <p className="propiedades-card__location">
                    <FiMapPin aria-hidden="true" />
                    <span>{copy.featured_location}</span>
                  </p>
                  <Link className="propiedades-cta" to={featured.route} state={{ scrollToTop: true }}>
                    <span>{copy.featured_cta}</span>
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )}

            <div className="propiedades-upcoming">
              <div className="propiedades-upcoming__header">
                <h2>{copy.categories_title}</h2>
                <p>{copy.categories_intro}</p>
              </div>

              <div className="propiedades-upcoming__grid">
                {upcoming.map((category) => {
                  const itemCopy = copy[category.id];
                  const Icon = UPCOMING_ICONS[category.id] || LuBuilding2;
                  const hasItems = Array.isArray(category.items) && category.items.length > 0;

                  return (
                    <article className="propiedades-mini-card" key={category.id}>
                      <div className="propiedades-mini-card__top">
                        <span className="propiedades-mini-card__icon" aria-hidden="true">
                          <Icon />
                        </span>
                        <span className="propiedades-badge">
                          <FiClock aria-hidden="true" />
                          <span>{hasItems ? `${category.items.length}` : copy.coming_soon_badge}</span>
                        </span>
                      </div>

                      <p className="propiedades-card__tag">{itemCopy.tag}</p>
                      <h3>{itemCopy.title}</h3>
                      <p className="propiedades-mini-card__desc">{itemCopy.desc}</p>

                      <Link className="propiedades-text-link" to={category.route} state={{ scrollToTop: true }}>
                        <span>{itemCopy.cta}</span>
                        <FiArrowRight aria-hidden="true" />
                      </Link>
                    </article>
                  );
                })}
              </div>
            </div>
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

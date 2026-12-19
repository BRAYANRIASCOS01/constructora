import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowLeft, FiArrowRight, FiClock, FiMapPin } from 'react-icons/fi';
import { LuBuilding2, LuMap } from 'react-icons/lu';
import Header from '../components/Header';
import BreadcrumbSimple from '../components/BreadcrumbSimple';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { useIdioma } from '../context/IdiomaContext';
import { getPropertyCategory } from '../utils/propiedades';
import '../styles/Propiedades.css';

const PHONE_DIGITS = '573234708860';
const CATEGORY_ICONS = {
  apartamentos: LuBuilding2,
  lotes: LuMap,
};

export default function PropiedadCategoria({ categorySlug }) {
  const { t } = useIdioma();
  const copy = t.propiedades_page;
  const category = getPropertyCategory(categorySlug);
  const itemCopy = copy[categorySlug];
  const Icon = CATEGORY_ICONS[categorySlug] || LuBuilding2;
  const items = Array.isArray(category?.items) ? category.items : [];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [categorySlug]);

  if (!category || !itemCopy) return null;

  const whatsappHref = `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(itemCopy.whatsapp_msg)}`;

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
                  <span>{itemCopy.eyebrow}</span>
                </p>
                <h1>{itemCopy.title}</h1>
              </div>
              <p className="propiedades-intro">{itemCopy.desc}</p>
            </header>

            {items.length > 0 ? (
              <div className="propiedades-items-grid">
                {items.map((item) => {
                  const itemHref = `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(
                    item.whatsappText || itemCopy.whatsapp_msg
                  )}`;
                  return (
                    <article className="propiedades-item-card" key={item.id}>
                      {item.photo && (
                        <div className="propiedades-item-card__media">
                          <img src={item.photo} alt={item.title} loading="lazy" decoding="async" />
                        </div>
                      )}
                      <div className="propiedades-item-card__body">
                        <h3>{item.title}</h3>
                        {item.description && <p>{item.description}</p>}
                        {item.location && (
                          <p className="propiedades-card__location">
                            <FiMapPin aria-hidden="true" />
                            <span>{item.location}{item.area ? ` · ${item.area}` : ''}</span>
                          </p>
                        )}
                        <a
                          className="propiedades-cta"
                          href={itemHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FaWhatsapp aria-hidden="true" />
                          <span>{copy.whatsapp_cta}</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <section className="propiedades-empty" aria-label={itemCopy.empty_title}>
                <div className="propiedades-empty__icon" aria-hidden="true">
                  <Icon />
                </div>

                <span className="propiedades-badge">
                  <FiClock aria-hidden="true" />
                  <span>{copy.coming_soon_badge}</span>
                </span>

                <h2>{itemCopy.empty_title}</h2>
                <p>{itemCopy.empty_desc}</p>

                <div className="propiedades-empty__actions">
                  <a
                    className="propiedades-cta"
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaWhatsapp aria-hidden="true" />
                    <span>{copy.whatsapp_cta}</span>
                  </a>

                  <Link className="propiedades-cta propiedades-cta--outline" to="/casas-lujo" state={{ scrollToTop: true }}>
                    <span>{copy.view_luxury_homes}</span>
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                </div>

                <Link className="propiedades-back-link" to="/propiedades" state={{ scrollToTop: true }}>
                  <FiArrowLeft aria-hidden="true" />
                  <span>{copy.back_to_properties}</span>
                </Link>
              </section>
            )}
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
              <span>{copy.view_all_projects}</span>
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

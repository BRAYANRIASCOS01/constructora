import { Link } from 'react-router-dom';
import { FiArrowDown } from 'react-icons/fi';
import { useIdioma } from '../context/IdiomaContext';
import heroPhoto from '../assets/ambito/casa-lujo.webp';
import colombiaPhoto from '../assets/proyectos-en-marcha/rincon-del-lago-foto.webp';
import usaPhoto from '../assets/coral_mall/cope_coral2.webp';
import '../styles/NosotrosSection.css';

const FINISHED_PROJECTS = [
  { name: 'Puertas del Sol', to: '/puertas-sol' },
  { name: 'Caña Dulce', to: '/cana-dulce' },
  { name: 'Palmeras de la Italia', to: '/palmeras-italia' },
  { name: 'Caña Brava', to: '/cana-brava' },
];

function FlagCO() {
  return (
    <svg className="nosotros-flag" viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="8" fill="#FCD116" />
      <rect y="8" width="24" height="4" fill="#003893" />
      <rect y="12" width="24" height="4" fill="#CE1126" />
    </svg>
  );
}

function FlagUS() {
  return (
    <svg className="nosotros-flag" viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect y="0" width="24" height="2" fill="#B22234" />
      <rect y="4" width="24" height="2" fill="#B22234" />
      <rect y="8" width="24" height="2" fill="#B22234" />
      <rect y="12" width="24" height="2" fill="#B22234" />
      <rect width="10" height="8.5" fill="#3C3B6E" />
      <circle cx="2.5" cy="2.2" r="0.6" fill="#FFFFFF" />
      <circle cx="5" cy="2.2" r="0.6" fill="#FFFFFF" />
      <circle cx="7.5" cy="2.2" r="0.6" fill="#FFFFFF" />
      <circle cx="3.7" cy="4.2" r="0.6" fill="#FFFFFF" />
      <circle cx="6.2" cy="4.2" r="0.6" fill="#FFFFFF" />
      <circle cx="2.5" cy="6.2" r="0.6" fill="#FFFFFF" />
      <circle cx="5" cy="6.2" r="0.6" fill="#FFFFFF" />
      <circle cx="7.5" cy="6.2" r="0.6" fill="#FFFFFF" />
    </svg>
  );
}

export default function NosotrosSection({ asPage = false }) {
  const { t } = useIdioma();
  const copy = t.nosotros_page;
  const HeadingTag = asPage ? 'h1' : 'h2';

  return (
    <div className={`nosotros-ns13${asPage ? ' nosotros-ns13--page' : ''}`} aria-label={copy.section_label}>
      {/* Bloque 1: Encabezado institucional (NS.02 A1) */}
      <section className="nosotros-band nosotros-band--paper nosotros-hero">
        <div className="nosotros-container nosotros-hero__grid">
          <div className="nosotros-hero__copy">
            <p className="nosotros-eyebrow">
              <span className="nosotros-eyebrow__dash" aria-hidden="true" />
              <span>{copy.hero_eyebrow}</span>
            </p>
            <HeadingTag className="nosotros-hero__title">
              {copy.hero_title_before} <em>{copy.hero_title_em}</em> {copy.hero_title_after}
            </HeadingTag>
            <p className="nosotros-hero__subtitle">{copy.hero_subtitle}</p>
            <a className="nosotros-cta-link" href="#nuestra-trayectoria">
              <span>{copy.hero_cta}</span>
              <FiArrowDown aria-hidden="true" />
            </a>
          </div>

          <figure className="nosotros-hero__figure">
            <div className="nosotros-hero__media">
              <img
                src={heroPhoto}
                alt={copy.hero_img_alt}
                loading={asPage ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
            <figcaption className="nosotros-caption nosotros-caption--split">
              <span>{copy.hero_caption_left}</span>
              <span>{copy.hero_caption_right}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Bloque 2: Quiénes somos (NS.03 A) */}
      <section className="nosotros-band nosotros-band--paper nosotros-band--border-top">
        <div className="nosotros-container nosotros-who__grid">
          <div className="nosotros-who__heading">
            <p className="nosotros-eyebrow">
              <span className="nosotros-eyebrow__dash" aria-hidden="true" />
              <span>{copy.who_eyebrow}</span>
            </p>
            <h2 className="nosotros-section-title">{copy.who_title}</h2>
          </div>

          <div className="nosotros-who__body">
            <p className="nosotros-lead">{copy.who_p1}</p>
            <p className="nosotros-lead">{copy.who_p2}</p>

            <div className="nosotros-field">
              <p className="nosotros-micro-label">{copy.who_field_title}</p>
              <ul className="nosotros-field__list">
                {copy.who_fields.map((item) => (
                  <li key={item}>
                    <span className="nosotros-dot" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Bloque 3: Nuestra trayectoria (NS.04 B / NS.05) */}
      <section id="nuestra-trayectoria" className="nosotros-band nosotros-band--green nosotros-track">
        <div className="nosotros-container">
          <div className="nosotros-track__grid">
            <div className="nosotros-track__intro">
              <p className="nosotros-eyebrow nosotros-eyebrow--light">
                <span className="nosotros-eyebrow__dash" aria-hidden="true" />
                <span>{copy.track_eyebrow}</span>
              </p>
              <h2 className="nosotros-section-title nosotros-section-title--light">{copy.track_title}</h2>
              <p className="nosotros-track__subtitle">{copy.track_subtitle}</p>
            </div>

            <dl className="nosotros-metrics">
              {copy.metrics.map((metric) => (
                <div className="nosotros-metric" key={metric.value}>
                  <dt className="nosotros-metric__value">{metric.value}</dt>
                  <dd className="nosotros-metric__label">{metric.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="nosotros-finished">
            <p className="nosotros-micro-label nosotros-micro-label--light">{copy.finished_title}</p>
            <ul className="nosotros-finished__list">
              {FINISHED_PROJECTS.map((project) => (
                <li key={project.to}>
                  <Link to={project.to} className="nosotros-finished__link">
                    <span className="nosotros-finished__bullet" aria-hidden="true" />
                    <span>{project.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Bloque 4: Misión y visión (NS.06 C) */}
      <section className="nosotros-band nosotros-band--paper">
        <div className="nosotros-container">
          <header className="nosotros-purpose__header">
            <p className="nosotros-eyebrow">
              <span className="nosotros-eyebrow__dash" aria-hidden="true" />
              <span>{copy.purpose_eyebrow}</span>
            </p>
            <h2 className="nosotros-section-title">{copy.purpose_title}</h2>
          </header>

          <div className="nosotros-purpose__grid">
            <article className="nosotros-purpose-card">
              <div className="nosotros-purpose-card__meta">
                <span className="nosotros-purpose-card__num">01</span>
                <span className="nosotros-purpose-card__sep" aria-hidden="true">·</span>
                <span className="nosotros-purpose-card__label">{copy.mission_label}</span>
              </div>
              <h3 className="nosotros-purpose-card__title">{copy.mission_title}</h3>
              <p className="nosotros-purpose-card__text">{copy.mission_text}</p>
            </article>

            <article className="nosotros-purpose-card nosotros-purpose-card--offset">
              <div className="nosotros-purpose-card__meta">
                <span className="nosotros-purpose-card__num">02</span>
                <span className="nosotros-purpose-card__sep" aria-hidden="true">·</span>
                <span className="nosotros-purpose-card__label">{copy.vision_label}</span>
              </div>
              <h3 className="nosotros-purpose-card__title">{copy.vision_title}</h3>
              <p className="nosotros-purpose-card__text">{copy.vision_text}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Bloque 5: Presencia nacional e internacional (NS.08 B) */}
      <section className="nosotros-band nosotros-band--beige">
        <div className="nosotros-container">
          <div className="nosotros-presence__header">
            <div>
              <p className="nosotros-eyebrow">
                <span className="nosotros-eyebrow__dash" aria-hidden="true" />
                <span>{copy.presence_eyebrow}</span>
              </p>
              <h2 className="nosotros-section-title">{copy.presence_title}</h2>
            </div>
            <p className="nosotros-presence__intro">{copy.presence_intro}</p>
          </div>

          <div className="nosotros-presence__grid">
            <article className="nosotros-presence-card">
              <figure className="nosotros-presence-card__figure">
                <div className="nosotros-presence-card__media nosotros-presence-card__media--co">
                  <img src={colombiaPhoto} alt={copy.co_img_alt} loading="lazy" decoding="async" />
                </div>
                <figcaption className="nosotros-caption">{copy.co_caption}</figcaption>
              </figure>
              <div className="nosotros-presence-card__body">
                <p className="nosotros-presence-card__tag">
                  <FlagCO />
                  <span>{copy.co_tag}</span>
                </p>
                <h3 className="nosotros-presence-card__title">{copy.co_title}</h3>
                <p className="nosotros-presence-card__desc">{copy.co_desc}</p>
                <p className="nosotros-micro-label">{copy.co_foot}</p>
              </div>
            </article>

            <article className="nosotros-presence-card nosotros-presence-card--offset">
              <figure className="nosotros-presence-card__figure">
                <div className="nosotros-presence-card__media nosotros-presence-card__media--us">
                  <img src={usaPhoto} alt={copy.us_img_alt} loading="lazy" decoding="async" />
                </div>
                <figcaption className="nosotros-caption">{copy.us_caption}</figcaption>
              </figure>
              <div className="nosotros-presence-card__body">
                <p className="nosotros-presence-card__tag">
                  <FlagUS />
                  <span>{copy.us_tag}</span>
                </p>
                <h3 className="nosotros-presence-card__title">{copy.us_title}</h3>
                <p className="nosotros-presence-card__desc">{copy.us_desc}</p>
                <p className="nosotros-micro-label">{copy.us_foot}</p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}

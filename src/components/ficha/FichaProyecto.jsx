import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiArrowRight, FiMapPin } from 'react-icons/fi';
import { useIdioma } from '../../context/IdiomaContext';
import { getNavigationMarker } from '../../utils/navigation';
import Breadcrumb from '../Breadcrumb';
import Footer from '../Footer';
import Header from '../Header';
import WhatsAppFloat from '../WhatsAppFloat';
import CaracteristicasFicha from './CaracteristicasFicha';
import GaleriaFicha from './GaleriaFicha';
import NavegacionFicha from './NavegacionFicha';
import PlanoFicha from './PlanoFicha';
import { AmenidadesFicha, AsesoriaFicha, UbicacionFicha } from './BloquesFicha';
import '../../styles/FichaProyecto.css';

const sectionComponents = {
  plan: PlanoFicha,
  features: CaracteristicasFicha,
  amenities: AmenidadesFicha,
  gallery: GaleriaFicha,
  location: UbicacionFicha,
  advisory: AsesoriaFicha,
};

export default function FichaProyecto({ project }) {
  const { t, idioma } = useIdioma();
  const ui = t.fichaProyecto;
  const copy = project.copy[idioma] || project.copy.es;
  const { sections, name, cover, logo } = project;
  const { key, hash } = useLocation();
  const [activeSection, setActiveSection] = useState('resumen');
  const [topic, setTopic] = useState(null);

  const advisory = sections.find(({ type }) => type === 'advisory');
  const activeType = sections.find(({ id }) => id === activeSection)?.type;
  const consult = advisory ? { href: '#' + advisory.id, onClick: () => setTopic(null) } : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = name + ' | Casas & Lotes';
    return () => { document.title = previousTitle; };
  }, [name]);

  useLayoutEffect(() => {
    const id = hash.slice(1);
    const anchor = document.getElementById(project.anchorAliases?.[id] || id);
    const top = anchor ? anchor.getBoundingClientRect().top + window.scrollY - getNavigationMarker() : 0;
    window.scrollTo({ top, behavior: 'instant' });
  }, [key, hash, project.anchorAliases]);

  useEffect(() => {
    const targets = ['resumen', ...sections.map(({ id }) => id)].map((id) => document.getElementById(id));
    let frame = 0;

    function update() {
      const marker = getNavigationMarker() + 1;
      const current = targets.findLast((element) => element && element.getBoundingClientRect().top <= marker);
      setActiveSection(current?.id || 'resumen');
    }

    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);

  return (
    <div
      className="ficha-page"
      data-cover-active={activeSection === 'resumen'}
      data-photo-section={activeType === 'features' || activeType === 'gallery'}
    >
      <Header />
      <main className="ficha-shell" aria-labelledby="ficha-title">
        <div className="ficha-cover" id="resumen">
          <Breadcrumb bare />
          <section className="ficha-hero" aria-labelledby="ficha-title">
            <div className="ficha-hero__intro">
              {copy.status && <p className="ficha-kicker ficha-hero__status">{copy.status}</p>}
              <h1 id="ficha-title">{name}<span aria-hidden="true">.</span></h1>
              {copy.category && <p className="ficha-hero__category">{copy.category}</p>}
              {consult && (
                <Link className="ficha-button" to={consult.href} onClick={consult.onClick}>
                  {ui.consult} <FiArrowRight aria-hidden="true" />
                </Link>
              )}
              {copy.locationLabel && (
                <p className="ficha-hero__location"><FiMapPin aria-hidden="true" />{copy.locationLabel}</p>
              )}
            </div>
            <figure className="ficha-hero__image" style={{ '--ficha-photo-ratio': cover.width / cover.height }}>
              <img {...cover} alt={copy.heroAlt} fetchPriority="high" decoding="async" />
            </figure>
          </section>

          {(logo || copy.metrics?.length > 0) && (
            <section className="ficha-summary" aria-label={ui.summary}>
              {logo && <div className="ficha-summary__logo"><img src={logo} alt={copy.logoAlt} /></div>}
              {copy.metrics?.length > 0 && (
                <dl>
                  {copy.metrics.map(({ value, label }) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              )}
            </section>
          )}
        </div>

        {sections.length > 0 && (
          <NavegacionFicha
            label={ui.navigation}
            activeSection={activeSection}
            items={[{ id: 'resumen', type: 'summary' }, ...sections].map(({ id, type }) => ({
              id,
              name: copy[type]?.navigation || ui.sections[type],
            }))}
          />
        )}

        {sections.map((section) => {
          const { id, type } = section;
          const Block = section.component || sectionComponents[type];
          const content = copy[type];
          const imageCount = type === 'gallery' ? section.images?.length || 0 : 0;
          return (
            <section className="ficha-section" id={id} key={id} aria-labelledby={id + '-title'}>
              <header className="ficha-section__heading">
                <h2 id={id + '-title'}>{content.title}</h2>
                {imageCount > 0 && (
                  <span className="ficha-gallery-count">{imageCount === 1 ? ui.imageCountSingle : ui.imageCount.replace('{count}', imageCount)}</span>
                )}
                {content.description && type !== 'advisory' && <p>{content.description}</p>}
              </header>
              <Block
                data={section}
                content={content}
                ui={ui}
                name={name}
                consult={consult}
                advisorCopy={t.expertos}
                topic={topic}
                onTopicChange={setTopic}
              />
            </section>
          );
        })}
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

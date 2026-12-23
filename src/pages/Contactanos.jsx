import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import ContactGuide from '../components/ContactGuide';
import Breadcrumb from '../components/Breadcrumb';
import Expertos from '../components/Expertos';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useIdioma } from '../context/IdiomaContext';
import hero from '../assets/contactanos-portada.webp';
import '../styles/Contactanos.css';

export default function Contactanos() {
  const { t } = useIdioma();
  const copy = t.contactanos;
  const { key } = useLocation();
  const [consultation, setConsultation] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t.header.contactanos + ' | Casas & Lotes';
    return () => { document.title = previousTitle; };
  }, [t.header.contactanos]);

  return (
    <div className="contact-page">
      <Header />
      <main>
        <div className="contact-page__content">
          <Breadcrumb bare />

          <section className="contact-hero" aria-labelledby="contact-heading">
            <div className="contact-hero__copy">
              <p className="contact-hero__eyebrow">{t.header.contactanos}</p>
              <h1 id="contact-heading">{copy.title}<br />{copy.titleEnd}</h1>
              <p className="contact-hero__intro">{copy.intro}</p>
              <button
                className="contact-button"
                type="button"
                aria-haspopup="dialog"
                onClick={() => setConsultation({})}
              >
                {copy.start} <FiArrowUpRight aria-hidden="true" />
              </button>
            </div>
            <div className="contact-hero__media">
              <img src={hero} alt={copy.imageAlt} fetchPriority="high" decoding="async" />
            </div>
          </section>

          <section className="contact-coverage" aria-labelledby="contact-coverage-heading">
            <div className="contact-coverage__heading">
              <h2 id="contact-coverage-heading">{copy.coverage}</h2>
              <p>{copy.coverageIntro}</p>
            </div>
            <div className="contact-coverage__countries">
              {Object.entries(copy.countries).map(([country, content]) => (
                <article className={'contact-country contact-country--' + country} key={country}>
                  <h3><span className="contact-country__flag" aria-hidden="true" />{content.title}</h3>
                  <p>{content.description}</p>
                  <span>{content.locations}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="contact-office" aria-labelledby="contact-office-heading">
            <div>
              <h2 id="contact-office-heading">{copy.officeTitle}</h2>
              <p>{copy.officeIntro}</p>
            </div>
            <article className="contact-office__card">
              <span className="contact-office__pin" aria-hidden="true"><FiMapPin /></span>
              <div>
                <h3>{copy.officeLocation}</h3>
                <p>{copy.officeDescription}</p>
                <button
                  className="contact-text-button"
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setConsultation({ office: true })}
                >
                  {copy.officeAction} <FiArrowUpRight aria-hidden="true" />
                </button>
              </div>
            </article>
          </section>
        </div>
        <Expertos onConsult={(advisor, phone) => setConsultation({ advisor, phone })} />
      </main>
      <Footer />

      {consultation && (
        <ContactGuide key={key} request={consultation} onClose={() => setConsultation(null)} />
      )}
    </div>
  );
}

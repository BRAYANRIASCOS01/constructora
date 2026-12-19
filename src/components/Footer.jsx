import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { FiChevronRight, FiMapPin, FiPhone } from 'react-icons/fi';
import { useIdioma } from '../context/IdiomaContext';
import '../styles/Footer.css';

const PHONE_DISPLAY = '+57 323 470 8860';
const PHONE_DIGITS = '573234708860';

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/casasylotes_respaldo?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==',
    icon: FaInstagram,
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=100069190637924',
    icon: FaFacebookF,
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@casaslotes5992?si=dGM_NtOFDym_yUOm',
    icon: FaYoutube,
  },
];

export default function Footer() {
  const { t } = useIdioma();
  const copy = t.footer || {};

  const navLinks = [
    { label: copy.nav_inicio || 'Inicio', to: '/', state: { scrollToTop: true } },
    { label: copy.nav_todos || 'Todos los proyectos', to: '/todos-los-proyectos', state: { scrollToTop: true } },
    { label: copy.nav_colombia || 'Proyectos Colombia', to: '/proyectos-colombia', state: { scrollToTop: true } },
    { label: copy.nav_usa || 'Proyectos USA', to: '/proyectos-usa', state: { scrollToTop: true } },
    { label: copy.nav_propiedades || 'Propiedades', to: '/propiedades', state: { scrollToTop: true } },
  ];

  const whatsappHref = `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(
    copy.whatsapp_msg || 'Hola, me interesa recibir información sobre los proyectos de Constructora Casas & Lotes.'
  )}`;

  return (
    <footer className="site-footer" aria-label={copy.aria_footer || 'Información de contacto y pie de página'}>
      <div className="site-footer__top-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
          <defs>
            <linearGradient id="footerWaveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#efe8dc" />
              <stop offset="55%" stopColor="#f5f2e9" />
              <stop offset="100%" stopColor="#e8c39b" />
            </linearGradient>
          </defs>
          <path d="M0 44C210 4 390 66 640 34C890 2 1150 62 1440 16V72H0Z" fill="url(#footerWaveGrad)" />
          <path d="M0 54C220 12 420 72 680 38C960 2 1180 68 1440 22" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" />
        </svg>
      </div>

      <div className="site-footer__body">
        <div className="site-footer__inner">
          <div className="site-footer__col site-footer__col--brand">
            <span className="site-footer__dash" aria-hidden="true" />
            <p className="site-footer__tagline">
              {copy.tagline || 'Proyectos residenciales y de inversión en Colombia y Estados Unidos.'}
            </p>
          </div>

          <nav className="site-footer__col" aria-label={copy.aria_nav || 'Enlaces del pie de página'}>
            <h3 className="site-footer__heading">{copy.nav_title || 'Navegación'}</h3>
            <span className="site-footer__dash" aria-hidden="true" />
            <ul className="site-footer__nav-list">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link className="site-footer__nav-link" to={item.to} state={item.state}>
                    <FiChevronRight aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">{copy.contact_title || 'Contáctanos'}</h3>
            <span className="site-footer__dash" aria-hidden="true" />
            <ul className="site-footer__contact-list">
              <li className="site-footer__contact-item">
                <span className="site-footer__contact-icon" aria-hidden="true">
                  <FiMapPin />
                </span>
                <span>{copy.location || 'Jamundí, Valle del Cauca'}</span>
              </li>
              <li className="site-footer__contact-item">
                <a className="site-footer__contact-link" href={`tel:+${PHONE_DIGITS}`}>
                  <span className="site-footer__contact-icon" aria-hidden="true">
                    <FiPhone />
                  </span>
                  <span>{PHONE_DISPLAY}</span>
                </a>
              </li>
              <li className="site-footer__contact-item">
                <a
                  className="site-footer__contact-link"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="site-footer__contact-icon" aria-hidden="true">
                    <FaWhatsapp />
                  </span>
                  <span>{copy.whatsapp_label || 'WhatsApp comercial'}</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="site-footer__col site-footer__col--social">
            <h3 className="site-footer__heading">{copy.social_title || 'Síguenos'}</h3>
            <span className="site-footer__dash" aria-hidden="true" />
            <div className="site-footer__social-list">
              {SOCIAL_LINKS.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <a
                    key={social.name}
                    className="site-footer__social-link"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                  >
                    <SocialIcon aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="site-footer__bottom-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
            <path d="M0 18C280 56 540 2 840 30C1100 54 1280 12 1440 24" fill="none" stroke="#f5f2e9" strokeWidth="2.4" opacity="0.88" />
          </svg>
        </div>
      </div>

      <div className="site-footer__legal">
        <div className="site-footer__legal-inner">
          <p>{copy.copy || '© 2026 Constructora Casas & Lotes S.A.S - L.L.C. · Todos los derechos reservados.'}</p>
        </div>
      </div>
    </footer>
  );
}

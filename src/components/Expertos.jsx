import { FaWhatsapp } from 'react-icons/fa';
import { useIdioma } from '../context/IdiomaContext';
import expertos from '../utils/expertos';
import '../styles/Expertos.css';

function toWhatsAppDigits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

function WhatsAppPill({ phone, name, copy, onConsult }) {
  const digits = toWhatsAppDigits(phone);
  if (!digits) return null;

  const message = (copy.whatsapp_msg || 'Hola {name}, me gustaría recibir información sobre los proyectos de Casas & Lotes.')
    .replace('{name}', name);
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  const ariaLabel = (copy.whatsapp_aria || 'Escribir por WhatsApp a {name} al {phone}')
    .replace('{name}', name)
    .replace('{phone}', phone);
  const Control = onConsult ? 'button' : 'a';
  const controlProps = onConsult
    ? { type: 'button', onClick: () => onConsult(phone), 'aria-haspopup': 'dialog' }
    : { href, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <Control className="experto-whatsapp" aria-label={ariaLabel} {...controlProps}>
      <span className="experto-whatsapp__icon" aria-hidden="true">
        <FaWhatsapp />
      </span>
      <span className="experto-whatsapp__number">{phone}</span>
    </Control>
  );
}

const Expertos = ({ listaFiltrada = null, sectionId = 'expertos', onConsult }) => {
  const { t } = useIdioma();
  const copy = t.expertos || {};
  const asesores = listaFiltrada || expertos;

  const countClass =
    asesores.length === 1
      ? 'expertos-grid--single'
      : asesores.length === 2
        ? 'expertos-grid--double'
        : 'expertos-grid--multi';

  return (
    <section
      className="expertos-section"
      id={sectionId || undefined}
      aria-labelledby={sectionId ? `${sectionId}-heading` : undefined}
    >
      <svg
        className="expertos-decor expertos-decor--top-left"
        viewBox="0 0 260 220"
        fill="none"
        aria-hidden="true"
      >
        <path d="M-20 190C18 118 82 58 190 22C212 14 234 7 254 2" stroke="#192F29" strokeWidth="1.2" opacity="0.55" />
        <path d="M-16 142C24 86 92 42 208 4" stroke="#2D5A3D" strokeWidth="1" opacity="0.45" />
        <path d="M-10 98C34 54 98 22 170 -6" stroke="#192F29" strokeWidth="0.9" opacity="0.35" />
      </svg>

      <svg
        className="expertos-decor expertos-decor--bottom-right"
        viewBox="0 0 260 220"
        fill="none"
        aria-hidden="true"
      >
        <path d="M280 30C242 102 178 162 70 198C48 206 26 213 6 218" stroke="#192F29" strokeWidth="1.2" opacity="0.55" />
        <path d="M276 78C236 134 168 178 52 216" stroke="#2D5A3D" strokeWidth="1" opacity="0.45" />
        <path d="M270 122C226 166 162 198 90 226" stroke="#192F29" strokeWidth="0.9" opacity="0.35" />
      </svg>

      <div className="expertos-inner">
        <header className="expertos-header">
          <div className="expertos-eyebrow">
            <span className="expertos-eyebrow__line" aria-hidden="true" />
            <span>{copy.eyebrow || 'Nuestro equipo'}</span>
            <span className="expertos-eyebrow__line" aria-hidden="true" />
          </div>

          <h2 id={sectionId ? `${sectionId}-heading` : undefined} className="expertos-title">
            {copy.titulo_inicio || 'Un equipo de'}{' '}
            <em>{copy.titulo_enfasis || 'expertos'}</em>{' '}
            {copy.titulo_fin || 'a tu lado'}
          </h2>

          <p className="expertos-subtitle">
            {copy.subtitulo || 'Profesionales comprometidos en acompañarte en cada etapa del proceso, con experiencia, confianza y conocimiento del mercado inmobiliario.'}
          </p>
        </header>

        <div className={`expertos-grid ${countClass}`}>
          {asesores.map((asesor) => {
            const roleText = asesor.roleKey ? copy[asesor.roleKey] : null;
            const projectText = asesor.projectKey ? copy[asesor.projectKey] : null;
            const legacyRole = asesor.cargo || (asesor.especialidadClave ? (copy[asesor.especialidadClave] || asesor.especialidadClave) : '');
            const displayName = asesor.nombre || copy[asesor.clave] || asesor.clave;
            const consult = onConsult ? (phone) => onConsult(asesor, phone) : undefined;

            return (
              <article className="experto-card" key={asesor.clave || displayName}>
                <div className="experto-media">
                  <img
                    src={asesor.imagen}
                    alt={displayName}
                    className="experto-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="experto-info">
                  <h3 className="experto-nombre">{displayName}</h3>

                  {roleText && projectText ? (
                    <p className="experto-cargo">
                      <span>{roleText}</span>
                      <span>{projectText}</span>
                    </p>
                  ) : legacyRole ? (
                    <p className="experto-cargo">{legacyRole}</p>
                  ) : null}

                  <span className="experto-divider" aria-hidden="true" />

                  <div className="experto-actions">
                    <WhatsAppPill phone={asesor.telefono} name={displayName} copy={copy} onConsult={consult} />
                    {asesor.telefono2 && (
                      <WhatsAppPill phone={asesor.telefono2} name={displayName} copy={copy} onConsult={consult} />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Expertos;

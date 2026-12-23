import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowUpRight, FiPhone, FiX } from 'react-icons/fi';
import { useIdioma } from '../context/IdiomaContext';
import { catalogName, catalogProjects } from '../utils/projectCatalog';
import expertos from '../utils/expertos';

const assignedAdvisors = {
  '/san-miguel': 'lina',
  '/quintas-marbella': 'ludivia',
};

function createMessage(copy, topic, country, projectName, advisor, detailIndexes) {
  const entry = copy.topics[topic];
  if (!entry || !advisor) return '';

  const countryName = copy.countries[country].name;
  const firstName = advisor.nombre.split(' ')[0];
  const greeting = copy.greeting.replace('{name}', firstName);
  let inquiry = entry.message;

  if (projectName && entry.project) {
    const project = copy.projectMessage.replace('{project}', projectName).replace('{country}', countryName);
    inquiry = [project, entry.project].join(' ');
  } else if (topic !== 'office') {
    inquiry = copy.countryMessage.replace('{question}', entry.message).replace('{country}', countryName);
  }

  if (detailIndexes.length) {
    const selected = detailIndexes.map((index) => entry.details[index]).join(', ');
    const detailIntro = topic === 'visit' || topic === 'video' ? copy.availabilityMessage : copy.detailsMessage;
    inquiry += ' ' + detailIntro + ': ' + selected + '.';
  }

  return [greeting, inquiry, copy.thanks].join(' ');
}

export default function ContactGuide({ request, onClose }) {
  const { t } = useIdioma();
  const copy = t.contactanos;
  const dialogRef = useRef(null);
  const [manual, setManual] = useState(request.advisor || null);
  const [choice, setChoice] = useState(() => {
    if (request.office) return 'colombia|';
    if (!request.advisor) return '';

    const country = request.phone.replace(/\D/g, '').startsWith('1') ? 'usa' : 'colombia';
    const project = Object.keys(assignedAdvisors).find((path) => assignedAdvisors[path] === request.advisor.clave);
    return country + '|' + (project || '');
  });
  const [topic, setTopic] = useState(request.office ? 'office' : '');
  const [detailIndexes, setDetailIndexes] = useState([]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const [country, projectPath] = choice.split('|');
  const allowedCountries = manual ? [country] : Object.keys(copy.countries);
  const choices = {
    colombia: [
      ...catalogProjects.filter((item) => item.country === 'colombia'),
      { to: '/casas-lujo', name: t.header.casas_lujo },
    ],
    usa: [
      ...catalogProjects.filter((item) => item.country === 'usa' && item.nameKey !== 'house1' && item.nameKey !== 'house2'),
      { to: 'usa-houses', name: copy.usHouses },
    ],
  };
  const project = choices[country]?.find((item) => item.to === projectPath);
  const projectName = project ? catalogName(project, t.catalogo) : '';
  const defaultAdvisor = country === 'usa' ? 'yulei' : 'sofia';
  const assignedAdvisor = topic === 'office' ? 'sofia' : assignedAdvisors[projectPath] || defaultAdvisor;
  const advisor = country ? manual || expertos.find(({ clave }) => clave === assignedAdvisor) : null;
  const phone = manual ? request.phone : advisor?.telefono;
  const digits = phone?.replace(/\D/g, '');
  const message = createMessage(copy, topic, country, projectName, advisor, detailIndexes);
  const whatsappHref = message && digits ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message) : undefined;
  const topicDetails = copy.topics[topic]?.details || [];

  function changeChoice(event) {
    const next = event.target.value;
    setChoice(next);
    if (topic === 'office' && !next.startsWith('colombia|')) {
      setTopic('');
      setDetailIndexes([]);
    }
  }

  function changeTopic(event) {
    setTopic(event.target.value);
    setDetailIndexes([]);
  }

  function toggleDetail(index) {
    setDetailIndexes((selected) => selected.includes(index)
      ? selected.filter((item) => item !== index)
      : [...selected, index]);
  }

  return (
    <dialog
      className="contact-guide"
      ref={dialogRef}
      aria-labelledby="contact-guide-heading"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
    >
      <div className="contact-guide__head">
        <div>
          <h2 id="contact-guide-heading">{copy.dialogTitle}</h2>
          <p>{copy.dialogIntro}</p>
        </div>
        <button
          className="contact-guide__close"
          type="button"
          aria-label={copy.close}
          onClick={() => dialogRef.current.close()}
        >
          <FiX aria-hidden="true" />
        </button>
      </div>
      <div className="contact-guide__fields">
        {manual && (
          <div className="contact-guide__manual">
            <span>{copy.manual.replace('{name}', manual.nombre)}</span>
            <button className="contact-text-button" type="button" onClick={() => setManual(null)}>{copy.automatic}</button>
          </div>
        )}
        <div className="contact-guide__field">
          <label htmlFor="contact-project">{copy.projectLabel}</label>
          <select id="contact-project" value={choice} onChange={changeChoice} aria-describedby="contact-project-hint">
            <option value="" disabled={Boolean(manual)}>{copy.projectPlaceholder}</option>
            {allowedCountries.map((key) => (
              <optgroup key={key} label={copy.countries[key].name}>
                <option value={key + '|'}>{copy.noProject} · {copy.countries[key].name}</option>
                {choices[key].map((item) => (
                  <option key={item.to} value={key + '|' + item.to}>{catalogName(item, t.catalogo)}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p id="contact-project-hint">{copy.projectHint}</p>
        </div>
        <div className="contact-guide__field">
          <label htmlFor="contact-topic">{copy.topicLabel}</label>
          <select id="contact-topic" value={topic} onChange={changeTopic}>
            <option value="">{copy.topicPlaceholder}</option>
            {Object.entries(copy.topics).filter(([id]) => id !== 'office' || country === 'colombia').map(([id, item]) => (
              <option key={id} value={id}>{item.label}</option>
            ))}
          </select>
        </div>
        {topicDetails.length > 0 && (
          <fieldset className="contact-guide__details">
            <legend>{copy.details} <small>{copy.optional}</small></legend>
            <div>
              {topicDetails.map((detail, index) => (
                <button
                  key={detail}
                  type="button"
                  aria-pressed={detailIndexes.includes(index)}
                  onClick={() => toggleDetail(index)}
                >
                  {detail}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>
      <div className="contact-guide__footer">
        <p className="contact-guide__recipient" aria-live="polite">
          {advisor ? (
            <>{manual ? copy.chosenRecipient + ':' : copy.recipient} <strong>{advisor.nombre}</strong> · {phone}</>
          ) : copy.pendingRecipient}
        </p>
        <div>
          <p className="contact-guide__preview-label">{copy.preview}</p>
          <p className="contact-guide__preview" role="status">{message || copy.pendingMessage}</p>
        </div>
        <div className="contact-guide__actions">
          <a className="contact-button" href={whatsappHref} aria-disabled={!whatsappHref} target="_blank" rel="noopener noreferrer">
            {copy.whatsapp} <FiArrowUpRight aria-hidden="true" />
          </a>
          {digits && (
            <a className="contact-guide__call" href={'tel:+' + digits}>
              <FiPhone aria-hidden="true" /> {copy.call}
            </a>
          )}
        </div>
        <p className="contact-guide__note">{copy.note}</p>
      </div>
    </dialog>
  );
}

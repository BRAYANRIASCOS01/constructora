import { FiArrowUpRight, FiCheckCircle } from 'react-icons/fi';
import {
  LuBaby, LuBuilding2, LuCar, LuDumbbell, LuFlame, LuFootprints, LuFuel, LuGoal,
  LuPawPrint, LuShieldCheck, LuSparkles, LuStore, LuSun, LuTreeDeciduous,
  LuUsersRound, LuUtensils, LuVolleyball, LuWaves,
} from 'react-icons/lu';

const icons = {
  pool: LuWaves,
  sun: LuSun,
  gym: LuDumbbell,
  volleyball: LuVolleyball,
  court: LuGoal,
  lounge: LuUsersRound,
  playground: LuBaby,
  grill: LuFlame,
  green: LuTreeDeciduous,
  trails: LuFootprints,
  pets: LuPawPrint,
  shops: LuStore,
  building: LuBuilding2,
  car: LuCar,
  fuel: LuFuel,
  shield: LuShieldCheck,
  sparkles: LuSparkles,
  utensils: LuUtensils,
};

export function AmenidadesFicha({ data, content }) {
  const hasMetrics = content.metrics?.length > 0;
  return (
    <div className={hasMetrics ? 'ficha-amenities' : 'ficha-amenities ficha-amenities--no-metrics'}>
      {hasMetrics && (
        <dl className="ficha-amenities__metrics">
          {content.metrics.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="ficha-amenities__groups" data-count={data.groups.length}>
        {data.groups.map(({ id, items }) => (
          <article key={id} className="ficha-amenities__group">
            <h3>{content.groups[id].title}</h3>
            <ul>
              {items.map((item) => {
                const Icon = icons[item] || FiCheckCircle;
                return <li key={item}><Icon aria-hidden="true" />{content.groups[id].items[item]}</li>;
              })}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export function UbicacionFicha({ data, content, ui, name }) {
  return (
    <div className="ficha-location">
      {data.mapSrc && (
        <div className="ficha-location__map">
          <iframe
            src={data.mapSrc}
            title={content.mapTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      )}
      <div className="ficha-location__info">
        <span className="ficha-kicker">{name}</span>
        <h3>{content.place}</h3>
        <p>{content.region}</p>
        {data.travelTime && (
          <div className="ficha-location__travel">
            <span>{data.travelTime}</span>
            <div><strong>{content.travelLabel}</strong><p>{content.travelNote}</p></div>
          </div>
        )}
        {data.externalMap && (
          <a className="ficha-expand" href={data.externalMap} target="_blank" rel="noopener noreferrer">
            {ui.maps} <FiArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

export function AsesoriaFicha({ data, content, ui, advisorCopy, topic, onTopicChange }) {
  const { advisor } = data;
  const digits = advisor.telefono.replace(/\D/g, '');
  const chosen = content.topics.find((item) => item.id === topic) || content.topics[0];
  const whatsapp = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(chosen.message);

  return (
    <div className="ficha-advisory">
      <div className="ficha-advisory__intro">
        <h3>{content.heading}</h3>
        <p>{content.description}</p>
      </div>
      <div className="ficha-advisory__advisor">
        <img src={data.photo || advisor.imagen} alt="" loading="lazy" decoding="async" />
        <div>
          {advisorCopy[advisor.roleKey] && <p className="ficha-kicker">{advisorCopy[advisor.roleKey]}</p>}
          <h4>{advisor.nombre}</h4>
          {advisorCopy[advisor.projectKey] && <p>{advisorCopy[advisor.projectKey]}</p>}
          <a className="ficha-expand" href={'tel:+' + digits}>{advisor.telefono}</a>
        </div>
      </div>
      <div className="ficha-advisory__request">
        <fieldset>
          <legend>{ui.topics}</legend>
          {content.topics.map((item) => (
            <button type="button" key={item.id} aria-pressed={item.id === chosen.id} onClick={() => onTopicChange(item.id)}>
              {item.label}
            </button>
          ))}
        </fieldset>
        <a className="ficha-button ficha-button--light" href={whatsapp} target="_blank" rel="noopener noreferrer">
          {ui.whatsapp} <FiArrowUpRight aria-hidden="true" />
        </a>
        <p>{ui.whatsappNote}</p>
      </div>
    </div>
  );
}

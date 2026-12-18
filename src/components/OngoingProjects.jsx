import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useIdioma } from '../context/IdiomaContext';
import vallePhoto from '../assets/proyectos-en-marcha/valle-sereno-foto.webp';
import valleLogo from '../assets/proyectos-en-marcha/valle-sereno-logo.png';
import rinconPhoto from '../assets/proyectos-en-marcha/rincon-del-lago-foto.webp';
import rinconLogo from '../assets/proyectos-en-marcha/rincon-del-lago-logo.png';
import sanMiguelPhoto from '../assets/proyectos-en-marcha/san-miguel-foto.webp';
import sanMiguelLogo from '../assets/proyectos-en-marcha/san-miguel-logo.png';
import marbellaPhoto from '../assets/proyectos-en-marcha/quintas-marbella-foto.webp';
import marbellaLogo from '../assets/proyectos-en-marcha/quintas-marbella-logo.png';
import coralPhoto from '../assets/proyectos-en-marcha/coral-mall-foto.webp';
import coralLogo from '../assets/proyectos-en-marcha/coral-mall-logo.png';
import { catalogProjects } from '../utils/projectCatalog';
import '../styles/OngoingProjects.css';

const featured = {
  name: 'Valle Sereno',
  route: '/valle-sereno',
  type: 'valle_sereno_titulo',
  location: 'Jamundí',
  photo: vallePhoto,
  logo: valleLogo,
  crop: '44% 55%',
};

const secondary = [
  {
    name: 'Rincón del Lago',
    route: '/rincon-del-lago',
    location: 'Alfaguara, Jamundí',
    photo: rinconPhoto,
    logo: rinconLogo,
    crop: '50% 60%',
  },
  {
    name: 'San Miguel',
    route: '/san-miguel',
    type: 'sanmiguel_titulo',
    location: 'Rozo, Palmira',
    photo: sanMiguelPhoto,
    logo: sanMiguelLogo,
    crop: '64% 48%',
  },
  {
    name: 'Quintas de Marbella',
    route: '/quintas-marbella',
    type: 'marbella_titulo',
    location: 'Jamundí',
    photo: marbellaPhoto,
    logo: marbellaLogo,
    crop: '55% 50%',
  },
  {
    name: 'Coral Mall',
    route: '/coral-mall',
    type: 'coral_titulo',
    location: 'Cape Coral, Florida',
    photo: coralPhoto,
    logo: coralLogo,
    crop: '50% 40%',
  },
];

function cornerPath(width, height, extension) {
  const inset = 5;
  const radius = 13;
  const thickness = 1.2;
  const bend = inset + radius;
  const right = width - inset;
  const bottom = height - inset;
  const horizontal = Math.min(width * 0.33, 96) * extension;
  const vertical = Math.min(height * 0.30, 82) * extension;

  return [
    'M', horizontal, inset, 'H', bend, 'Q', inset, inset, inset, bend, 'V', vertical,
    'L', inset + thickness, bend, 'Q', inset + thickness, inset + thickness, bend, inset + thickness, 'Z',
    'M', width - horizontal, bottom, 'H', right - radius, 'Q', right, bottom, right, bottom - radius,
    'V', height - vertical, 'L', right - thickness, bottom - radius,
    'Q', right - thickness, bottom - thickness, right - radius, bottom - thickness, 'Z',
  ].join(' ');
}

function SecondaryCorners() {
  const svgRef = useRef(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const card = svg.parentElement;
    const path = svg.firstElementChild;

    function updatePath() {
      const { clientWidth: width, clientHeight: height } = card;
      if (!width || !height) return;

      const rest = cornerPath(width, height, 1);
      const active = cornerPath(width, height, 1.22);
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      path.setAttribute('d', rest);
      svg.style.setProperty('--corners-rest', 'path("' + rest + '")');
      svg.style.setProperty('--corners-active', 'path("' + active + '")');
    }

    updatePath();
    if (!('ResizeObserver' in window)) return;
    const observer = new ResizeObserver(updatePath);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return <svg ref={svgRef} className="ongoing-projects__corners" aria-hidden="true"><path /></svg>;
}

function HeadingSpine() {
  return (
    <svg className="ongoing-projects__spine" viewBox="0 0 92 138" aria-hidden="true">
      <g fill="none" strokeWidth="1.2">
        <path d="M28 8 V128" pathLength="1" stroke="currentColor" />
        <path className="ongoing-projects__spine-arm" d="M28 26 H88" pathLength="1" stroke="currentColor" />
        <path className="ongoing-projects__spine-arm" d="M28 66 H70" pathLength="1" stroke="var(--ongoing-orange)" />
        <path className="ongoing-projects__spine-arm" d="M28 106 H84" pathLength="1" stroke="currentColor" />
      </g>
      <circle cx="28" cy="26" r="3.1" fill="currentColor" />
      <circle cx="28" cy="66" r="3.1" fill="var(--ongoing-orange)" />
      <circle cx="28" cy="106" r="3.1" fill="currentColor" />
    </svg>
  );
}

function scrollToProjectTop(event) {
  const { defaultPrevented, button, metaKey, ctrlKey, shiftKey, altKey } = event;
  if (!defaultPrevented && button === 0 && !metaKey && !ctrlKey && !shiftKey && !altKey) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function ProjectCard({ project, type, linkText, linkPrefix, featured = false }) {
  const { name, route, location, photo, logo, crop } = project;

  return (
    <article className={featured ? 'ongoing-projects__card ongoing-projects__card--featured' : 'ongoing-projects__card'}>
      <div className="ongoing-projects__image">
        <img src={photo} alt="" loading="lazy" decoding="async" style={{ objectPosition: crop }} />
      </div>
      <div className="ongoing-projects__logo">
        <img src={logo} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="ongoing-projects__info">
        <div>
          <h3 className="ongoing-projects__name">{name}</h3>
          <p className="ongoing-projects__meta">
            <span>{type}</span>
            <span className="ongoing-projects__location">{location}</span>
          </p>
        </div>
        <Link
          className="ongoing-projects__link"
          to={route}
          onClick={scrollToProjectTop}
          aria-label={linkPrefix + ' ' + name}
        >
          {linkText} <span aria-hidden="true">↗</span>
          <svg viewBox="0 0 120 44" className="ongoing-projects__link-outline" aria-hidden="true">
            <path d="M23 2 C10 2 2 10 2 22 S10 42 23 42 L23 40.65 C11.35 40.65 3.35 30.65 3.35 22 S11.35 3.35 23 3.35 Z" />
            <path className="ongoing-projects__link-arm" d="M22.9 2 H112 L22.9 3.35 Z" />
            <path className="ongoing-projects__link-arm ongoing-projects__link-arm--bottom" d="M22.9 42 H112 L22.9 40.65 Z" />
          </svg>
        </Link>
      </div>
      {!featured && <SecondaryCorners />}
    </article>
  );
}

function ProjectShowcase({ completed = false }) {
  const { t } = useIdioma();
  const { intro, countryCondominium, viewMoreAbout } = t.proyectos_en_marcha;
  const headingRef = useRef(null);
  const headingId = completed ? 'completed-projects-heading' : 'ongoing-projects-heading';
  const cards = completed
    ? catalogProjects.filter(project => project.status === 'finished').map(project => ({
        ...project,
        route: project.to,
        location: t.catalogo.locations[project.location],
        crop: '50% 50%',
      }))
    : secondary;

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const heading = headingRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35) return;
      heading.classList.add('ongoing-projects__heading--enter');
      observer.disconnect();
    }, { threshold: 0.35 });

    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={completed ? 'proyectos-entregados' : 'proyectos'}
      className={completed ? 'ongoing-projects ongoing-projects--completed' : 'ongoing-projects'}
      aria-labelledby={headingId}
    >
      <div className="ongoing-projects__content">
        <header className="ongoing-projects__heading" ref={headingRef}>
          <HeadingSpine />
          <div className="ongoing-projects__heading-copy">
            <p className="ongoing-projects__eyebrow">Casas &amp; Lotes</p>
            <h2 id={headingId}>{completed ? t.entregados.titulo : t.proyectos.titulo}</h2>
            <p className="ongoing-projects__intro">{completed ? t.entregados.subtitulo : intro}</p>
          </div>
        </header>
        <div className="ongoing-projects__layout">
          {!completed && (
            <ProjectCard
              project={featured}
              type={t.proyectos[featured.type]}
              linkText={t.proyectos.boton}
              linkPrefix={viewMoreAbout}
              featured
            />
          )}
          <div className="ongoing-projects__secondary">
            {cards.map((project) => (
              <ProjectCard
                key={project.route}
                project={project}
                type={completed ? t.catalogo.types[project.type] : project.type ? t.proyectos[project.type] : countryCondominium}
                linkText={t.proyectos.boton}
                linkPrefix={viewMoreAbout}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CompletedProjects() {
  return <ProjectShowcase completed />;
}

export default function OngoingProjects() {
  return <ProjectShowcase />;
}

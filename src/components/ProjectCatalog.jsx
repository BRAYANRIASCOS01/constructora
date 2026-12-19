import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuCalendarCheck, LuGlobe, LuHouse, LuMapPin, LuSearchX } from 'react-icons/lu';
import { useIdioma } from '../context/IdiomaContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { catalogLocations, catalogName, catalogProjects, filterCatalog, initialCatalogQuery, matchesCatalogType } from '../utils/projectCatalog';
import CatalogDropdown from './CatalogDropdown';
import '../styles/ProjectCatalog.css';

const breakpoints = ['(max-width: 650px)', '(max-width: 1050px)'];
const getColumns = () => window.matchMedia(breakpoints[0]).matches ? 1 : window.matchMedia(breakpoints[1]).matches ? 2 : 3;

function subscribeColumns(onChange) {
  const queries = breakpoints.map(query => window.matchMedia(query));
  queries.forEach(query => query.addEventListener('change', onChange));
  return () => queries.forEach(query => query.removeEventListener('change', onChange));
}

function CardEdge({ position }) {
  return (
    <svg className={'catalog-edge catalog-edge--' + position} viewBox="0 0 400 4" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 2Q200 -2 400 2Q200 6 0 2Z" fill="currentColor" />
    </svg>
  );
}

function ProjectCard({ project, copy, translations, leaving, index, previousPath }) {
  const name = catalogName(project, copy);
  const description = project.id === 'coral_titulo'
    ? translations.coral_detalle.descripcion
    : translations.proyectos[project.descriptionKey];

  return (
    <article
      className="catalog-card"
      data-project-id={project.id}
      data-leaving={leaving}
      inert={leaving}
      style={{ '--catalog-index': index }}
    >
      <CardEdge position="top" />
      <div className="catalog-photo">
        <div className="catalog-image-layer">
          <img src={project.photo} alt="" loading="lazy" decoding="async" />
        </div>
        <svg className="catalog-curve" viewBox="0 0 400 32" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 16C90 -12 180 0 250 15S350 29 400 4V32H0Z" fill="#FFFFFF" />
          <path className="catalog-curve-accent" d="M0 16C90 -12 180 0 250 15S350 29 400 4C350 31 320 31 250 18S90 -8 0 16Z" />
        </svg>
      </div>
      <div className="catalog-identity">
        <h2>{name}</h2>
        <div className="catalog-brand">
          <img src={project.logo} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <p className="catalog-description">{description}</p>
      <div className="catalog-facts">
        <div className="catalog-fact"><LuHouse aria-hidden="true" />{copy.types[project.type]}</div>
        <div className="catalog-fact"><LuMapPin aria-hidden="true" />{copy.locations[project.location]}, {copy.countries[project.country]}</div>
      </div>
      <div className="catalog-status" data-status={project.status}>{copy.statuses[project.status]}</div>
      <Link
        className="catalog-cta"
        to={project.to}
        state={{ previousPath }}
        aria-label={copy.viewProject + ' ' + name}
        onClick={(event) => {
          if (!event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }}
      >
        <span>{copy.viewProject}</span><LuArrowRight aria-hidden="true" />
      </Link>
      <CardEdge position="bottom" />
    </article>
  );
}

function CatalogGrid({ projects, targetIds, busy, copy, translations, onClear, reducedMotion, previousPath }) {
  const gridRef = useRef(null);
  const previousRects = useRef(new Map());
  const initialized = useRef(false);
  const columns = useSyncExternalStore(subscribeColumns, getColumns);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const cards = Array.from(grid.querySelectorAll('.catalog-card'));
    const rows = Array.from(grid.querySelectorAll('.catalog-row'));
    const animations = [];
    const recordPositions = () => {
      const base = grid.getBoundingClientRect();
      return new Map(cards.map(card => {
        const rect = card.getBoundingClientRect();
        return [card.dataset.projectId, { x: rect.left - base.left, y: rect.top - base.top }];
      }));
    };

    const positions = recordPositions();
    let observer;
    if (!reducedMotion && !initialized.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            delete entry.target.dataset.pending;
            entry.target.dataset.entered = 'true';
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      rows.slice(1).forEach(row => {
        row.dataset.pending = 'true';
        observer.observe(row);
      });
    } else if (!reducedMotion && initialized.current) {
      cards.forEach(card => {
        if (typeof card.animate !== 'function') return;
        const old = previousRects.current.get(card.dataset.projectId);
        const next = positions.get(card.dataset.projectId);
        if (old) {
          const x = old.x - next.x;
          const y = old.y - next.y;
          if (Math.abs(x) + Math.abs(y) > 0.5) {
            animations.push(card.animate([{ transform: 'translate(' + x + 'px, ' + y + 'px)' }, { transform: 'none' }], {
              duration: 420, easing: 'cubic-bezier(.22,1,.36,1)',
            }));
          }
        } else {
          animations.push(card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }));
        }
      });
    }

    previousRects.current = positions;
    initialized.current = true;
    let width = grid.clientWidth;
    const resize = new ResizeObserver(() => {
      if (width !== grid.clientWidth) {
        width = grid.clientWidth;
        animations.forEach(animation => animation.cancel());
        previousRects.current = recordPositions();
      }
    });
    resize.observe(grid);

    return () => {
      observer?.disconnect();
      resize.disconnect();
      animations.forEach(animation => animation.cancel());
      rows.forEach(row => {
        delete row.dataset.pending;
        delete row.dataset.entered;
      });
    };
  }, [projects, columns, reducedMotion]);

  const rows = [];
  for (let index = 0; index < projects.length; index += columns) rows.push(projects.slice(index, index + columns));

  return (
    <div className="catalog-cards" ref={gridRef} aria-busy={busy}>
      {rows.map((row, index) => (
        <div key={index} className="catalog-row" data-count={row.length}>
          {row.map((project, cardIndex) => (
            <ProjectCard key={project.id} project={project} copy={copy} translations={translations} leaving={!targetIds.has(project.id)} index={cardIndex} previousPath={previousPath} />
          ))}
        </div>
      ))}
      {projects.length === 0 && (
        <div className="catalog-empty">
          <LuSearchX aria-hidden="true" />
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyDescription}</p>
          <button type="button" className="catalog-clear-all" onClick={onClear}>{copy.clearAll}</button>
        </div>
      )}
    </div>
  );
}

const types = ['lotes', 'residencial', 'comercial', 'urbanizacion', 'condominio', 'casas', 'terrenos'];
const countries = ['colombia', 'usa'];
const statuses = ['ongoing', 'finished', 'forSale', 'future'];
const orders = ['recommended', 'az', 'za', 'ongoing'];
const fields = [
  { id: 'country', icon: LuGlobe },
  { id: 'type', icon: LuHouse },
  { id: 'location', icon: LuMapPin },
  { id: 'status', icon: LuCalendarCheck },
];

function optionsFor(ids, names, all) {
  return [{ value: '', label: all }, ...ids.map(value => ({ value, label: names[value] }))];
}

export default function ProjectCatalog({
  navigationFilters,
  lockedCountry = '',
  headingCopy = null,
  previousPath = '/todos-los-proyectos',
}) {
  const { t, idioma } = useIdioma();
  const copy = t.catalogo;
  const heading = headingCopy || { eyebrow: copy.eyebrow, title: copy.title, intro: copy.intro };
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState(() => initialCatalogQuery(navigationFilters, lockedCountry));
  const [shownQuery, setShownQuery] = useState(query);
  const [openField, setOpenField] = useState(null);
  const catalogRef = useRef(null);
  const timer = useRef(null);

  const projects = useMemo(() => filterCatalog(query, copy, idioma), [query, copy, idioma]);
  const shownProjects = useMemo(() => filterCatalog(shownQuery, copy, idioma), [shownQuery, copy, idioma]);
  const targetIds = new Set(projects.map(project => project.id));

  const countryProjects = useMemo(
    () => (lockedCountry ? catalogProjects.filter(project => project.country === lockedCountry) : catalogProjects),
    [lockedCountry]
  );
  const visibleFields = useMemo(
    () => (lockedCountry ? fields.filter(field => field.id !== 'country') : fields),
    [lockedCountry]
  );
  const availableTypes = useMemo(
    () => types.filter(type => countryProjects.some(project => matchesCatalogType(project, type))),
    [countryProjects]
  );
  const availableStatuses = useMemo(
    () => statuses.filter(status => countryProjects.some(project => project.status === status)),
    [countryProjects]
  );
  const locations = Object.keys(catalogLocations).filter(location => !query.country || catalogLocations[location] === query.country);
  const filterOptions = {
    country: optionsFor(countries, copy.countries, copy.all.country),
    type: optionsFor(availableTypes, copy.types, copy.all.type),
    location: optionsFor(locations, copy.locations, copy.all.location),
    status: optionsFor(availableStatuses, copy.statuses, copy.all.status),
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const closeField = useCallback(field => setOpenField(current => current === field ? null : current), []);

  function apply(next) {
    window.clearTimeout(timer.current);
    const nextIds = new Set(filterCatalog(next, copy, idioma).map(project => project.id));
    setQuery(next);
    if (!reducedMotion && shownProjects.some(project => !nextIds.has(project.id))) {
      timer.current = window.setTimeout(() => setShownQuery(next), 140);
    } else {
      setShownQuery(next);
    }
    if (!nextIds.size) setOpenField(null);
  }

  function changeFilter(field, value) {
    const next = { ...query, [field]: value };
    if (field === 'country' && value && catalogLocations[next.location] !== value) next.location = '';
    apply(next);
  }

  function clearAll() {
    apply({ ...initialCatalogQuery(undefined, lockedCountry), order: query.order });
    setOpenField(null);
    catalogRef.current.querySelector('.catalog-trigger')?.focus();
  }

  const activeCount = visibleFields.filter(field => query[field.id]).length;

  return (
    <main id="inicio" className="project-catalog" ref={catalogRef}>
      <div className="catalog-heading">
        <div>
          <div className="catalog-eyebrow">{heading.eyebrow}</div>
          <h1>{heading.title}</h1>
        </div>
        <p className="catalog-intro">{heading.intro}</p>
      </div>
      <section className="catalog-content" aria-label={copy.catalogLabel}>
        <div className="catalog-filters">
          {visibleFields.map(({ id, icon }) => (
            <CatalogDropdown
              key={id}
              label={copy.fields[id]}
              icon={icon}
              options={filterOptions[id]}
              value={query[id]}
              open={openField === id}
              onOpen={() => setOpenField(id)}
              onClose={() => closeField(id)}
              onSelect={value => changeFilter(id, value)}
              clearLabel={copy.clearOne + ' ' + copy.fields[id]}
              onClear={() => changeFilter(id, '')}
            />
          ))}
        </div>
        <div className="catalog-actions">
          <span>{activeCount === 0 ? copy.noFilters : activeCount + ' ' + (activeCount === 1 ? copy.oneFilter : copy.manyFilters)}</span>
          <button className="catalog-clear-all" type="button" onClick={clearAll} disabled={!activeCount}>{copy.clearAll}</button>
        </div>
        <div className="catalog-meta">
          <span className="catalog-count" role="status" aria-live="polite" aria-atomic="true">
            <strong>{projects.length}</strong> {projects.length === 1 ? copy.oneResult : copy.manyResults}
          </span>
          <CatalogDropdown
            sort
            disabled={!projects.length}
            label={copy.sort}
            options={orders.map(value => ({ value, label: copy.orders[value] }))}
            value={query.order}
            open={openField === 'order'}
            onOpen={() => setOpenField('order')}
            onClose={() => closeField('order')}
            onSelect={value => apply({ ...query, order: value })}
          />
        </div>
        <CatalogGrid
          projects={shownProjects}
          targetIds={targetIds}
          busy={query !== shownQuery}
          copy={copy}
          translations={t}
          onClear={clearAll}
          reducedMotion={reducedMotion}
          previousPath={previousPath}
        />
      </section>
    </main>
  );
}

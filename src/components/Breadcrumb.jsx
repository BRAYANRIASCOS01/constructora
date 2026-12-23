import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIdioma } from '../context/IdiomaContext';
import { catalogName, catalogProjects } from '../utils/projectCatalog';
import '../styles/Breadcrumb.css';

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m3 10 9-7 9 7v10H3z" />
      <path d="M9 20v-7h6v7" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 3 5 5-5 5" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" focusable="false">
      <circle cx="4" cy="10" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="16" cy="10" r="1.4" />
    </svg>
  );
}

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function buildRoute(pathname, previousPath, t) {
  const path = normalizePath(pathname);
  if (path === '/') return [];

  const homeLabel = t.breadcrumb?.inicio || t.header?.inicio || 'Inicio';
  const home = { label: homeLabel, href: '/' };

  if (path === '/todos-los-proyectos') {
    return [home, { label: t.header?.todos_proyectos || 'Todos los proyectos', href: path }];
  }
  if (path === '/proyectos-colombia') {
    return [home, { label: t.header?.proyectos_colombia || 'Proyectos Colombia', href: path }];
  }
  if (path === '/proyectos-usa') {
    return [home, { label: t.header?.proyectos_usa || 'Proyectos USA', href: path }];
  }

  const project = catalogProjects.find((item) => normalizePath(item.to) === path);
  if (project) {
    const fromAll = normalizePath(previousPath) === '/todos-los-proyectos';
    const parent = fromAll
      ? { label: t.header?.todos_proyectos || 'Todos los proyectos', href: '/todos-los-proyectos' }
      : project.country === 'usa'
        ? { label: t.header?.proyectos_usa || 'Proyectos USA', href: '/proyectos-usa' }
        : { label: t.header?.proyectos_colombia || 'Proyectos Colombia', href: '/proyectos-colombia' };

    return [home, parent, { label: catalogName(project, t.catalogo), href: project.to }];
  }

  const properties = { label: t.header?.propiedades || 'Propiedades', href: '/propiedades' };

  if (path === '/propiedades') {
    return [home, properties];
  }
  if (path === '/casas-lujo') {
    return [home, properties, { label: t.header?.casas_lujo || 'Casas de lujo', href: path }];
  }
  if (path === '/propiedades/apartamentos') {
    return [home, properties, { label: t.header?.apartamentos || 'Apartamentos', href: path }];
  }
  if (path === '/propiedades/lotes') {
    return [home, properties, { label: t.header?.lotes || 'Lotes', href: path }];
  }
  if (path === '/nosotros') {
    return [home, { label: t.header?.nosotros || 'Nosotros', href: path }];
  }
  if (path === '/contactanos') {
    return [home, { label: t.header.contactanos, href: path }];
  }

  return [home];
}

function normalizeCustomItems(items) {
  return items.map((item) => ({
    label: item.label,
    href: item.href ?? item.path ?? '/',
  }));
}

export default function Breadcrumb({ items = null, customPath = null, bare = false }) {
  const { t } = useIdioma();
  const location = useLocation();
  const menuId = useId();
  const navRef = useRef(null);
  const listRef = useRef(null);
  const measureRef = useRef(null);
  const toggleRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const previousPath = location.state?.previousPath || null;

  const route = useMemo(() => {
    const custom = items ?? customPath;
    if (Array.isArray(custom) && custom.length > 0) {
      return normalizeCustomItems(custom);
    }
    return buildRoute(location.pathname, previousPath, t);
  }, [items, customPath, location.pathname, previousPath, t]);

  const routeKey = route.map((item) => `${item.href}:${item.label}`).join('|');

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, routeKey]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const measure = measureRef.current;
    if (!nav || !measure || route.length <= 1) {
      setCollapsed(false);
      return undefined;
    }

    let frame = 0;

    function update() {
      const nextCollapsed = route.length > 2 && measure.scrollWidth > nav.clientWidth + 1;
      if (collapsed === nextCollapsed) return;
      const focusedItem = document.activeElement;
      if (listRef.current?.contains(focusedItem) && !focusedItem.matches('.breadcrumb__home')) {
        shouldRestoreFocusRef.current = true;
      }
      setMenuOpen(false);
      setCollapsed(nextCollapsed);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(nav);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) schedule();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [route.length, routeKey, collapsed]);

  useLayoutEffect(() => {
    if (!shouldRestoreFocusRef.current) return;
    shouldRestoreFocusRef.current = false;
    if (collapsed) {
      toggleRef.current?.focus();
    } else {
      const firstLevel = listRef.current?.querySelector('a:not(.breadcrumb__home)');
      (firstLevel || listRef.current?.querySelector('a'))?.focus();
    }
  }, [collapsed]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleClickOutside(event) {
      if (!navRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  if (route.length <= 1) {
    return null;
  }

  const lastIndex = route.length - 1;
  const homeItem = route[0];
  const middleItems = route.slice(1, lastIndex);
  const currentItem = route[lastIndex];
  const navLabel = t.breadcrumb?.aria_label || 'Ruta de navegación';
  const showLevelsLabel = t.breadcrumb?.mostrar_niveles || 'Mostrar niveles anteriores';

  function handleKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      toggleRef.current?.focus();
    }
  }

  const navElement = (
    <nav
      ref={navRef}
      className="breadcrumb"
      aria-label={navLabel}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}
    >
      <ol ref={measureRef} className="breadcrumb__list breadcrumb__measure" aria-hidden="true" inert>
        <li>
          <span className="breadcrumb__link breadcrumb__home">
            <HomeIcon />
          </span>
        </li>
        {middleItems.map((item) => (
          <li key={`${item.href}-${item.label}`}>
            <span className="breadcrumb__separator">
              <ChevronIcon />
            </span>
            <span className="breadcrumb__link">{item.label}</span>
          </li>
        ))}
        <li>
          <span className="breadcrumb__separator">
            <ChevronIcon />
          </span>
          <span className="breadcrumb__current">{currentItem.label}</span>
        </li>
      </ol>

      <ol ref={listRef} className="breadcrumb__list">
        <li>
          <Link
            to={homeItem.href}
            className="breadcrumb__link breadcrumb__home"
            aria-label={homeItem.label}
            title={homeItem.label}
          >
            <HomeIcon />
          </Link>
        </li>

        {collapsed ? (
          <li className="breadcrumb__overflow">
            <span className="breadcrumb__separator" aria-hidden="true">
              <ChevronIcon />
            </span>
            <button
              ref={toggleRef}
              type="button"
              className="breadcrumb__toggle"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={showLevelsLabel}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MoreIcon />
            </button>
            <ul id={menuId} className="breadcrumb__menu" hidden={!menuOpen}>
              {middleItems.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link to={item.href} onClick={() => setMenuOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ) : (
          middleItems.map((item) => (
            <li key={`${item.href}-${item.label}`}>
              <span className="breadcrumb__separator" aria-hidden="true">
                <ChevronIcon />
              </span>
              <Link to={item.href} className="breadcrumb__link">
                {item.label}
              </Link>
            </li>
          ))
        )}

        <li>
          <span className="breadcrumb__separator" aria-hidden="true">
            <ChevronIcon />
          </span>
          <span className="breadcrumb__current" aria-current="page" title={currentItem.label}>
            {currentItem.label}
          </span>
        </li>
      </ol>
    </nav>
  );

  if (bare) return navElement;
  return <div className="breadcrumb-shell">{navElement}</div>;
}

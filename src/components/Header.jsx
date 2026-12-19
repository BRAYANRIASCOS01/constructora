import { Children, cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LuBuilding2, LuChevronDown, LuGlobe, LuGrid2X2, LuHouse, LuMap, LuMapPin } from 'react-icons/lu';
import logo from '../assets/logo-navegacion.webp';
import { useIdioma } from '../context/IdiomaContext';
import { getNavigationMarker } from '../utils/navigation';
import '../styles/Header.css';

const catalog = '/todos-los-proyectos';
const mobileQuery = '(max-width: 1100px)';
const homeSections = [
  ['inicio', 'inicio'],
  ['ambito', 'proyectos'],
  ['proyectos', 'proyectos'],
  ['stats', 'nosotros'],
  ['proyectos-entregados', 'proyectos'],
  ['expertos', 'contactanos'],
  ['contactanos', 'contactanos'],
];
const projectLinks = [
  [catalog, 'todos_proyectos', LuGrid2X2],
  ['/proyectos-colombia', 'proyectos_colombia', LuMapPin],
  ['/proyectos-usa', 'proyectos_usa', LuGlobe],
];
const propertyLinks = [
  ['/casas-lujo', 'casas_lujo', LuHouse],
  ['/propiedades/apartamentos', 'apartamentos', LuBuilding2],
  ['/propiedades/lotes', 'lotes', LuMap],
];

function HeaderOutline() {
  const outlineRef = useRef(null);
  const pathRef = useRef(null);

  useLayoutEffect(() => {
    const outline = outlineRef.current;
    const path = pathRef.current;
    const header = outline.closest('.site-header');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let compact = window.scrollY >= 100;
    let progress = Number(compact);
    let frame = 0;
    let width;
    let brandEnd;
    let logoTop;
    let logoBox;
    let logoHeight;

    function draw() {
      const mix = (expanded, contracted) => expanded + (contracted - expanded) * progress;
      const shapeHeight = mix(94, 56);
      const navHeight = mix(48, 56);
      const radius = navHeight / 2 - 0.5;
      const right = width - navHeight / 2;
      const left = mix(40, 28);
      const band = navHeight - 0.5;
      const bottom = shapeHeight - 0.5;

      const dimensions = {
        '--header-top': mix(18, 12),
        '--shape-height': shapeHeight,
        '--nav-height': navHeight,
        '--logo-top': mix(logoTop, 5),
        '--logo-box': mix(logoBox, 46),
        '--logo-height': mix(logoHeight, 44),
      };
      for (const [property, value] of Object.entries(dimensions)) {
        header.style.setProperty(property, value + 'px');
      }
      header.style.setProperty('--shadow-alpha', mix(0.08, 0.12));

      // The lower edge of the logo joins the lower edge of the bar as it contracts.
      outline.setAttribute('viewBox', [0, 0, width, shapeHeight].join(' '));
      path.setAttribute('d', [
        ['M', left, 0.5, 'H', right],
        ['A', radius, radius, 0, 0, 1, width - 0.5, navHeight / 2],
        ['A', radius, radius, 0, 0, 1, right, band, 'H', brandEnd + 46],
        ['C', brandEnd + 16, band, brandEnd + 20, bottom, brandEnd - 12, bottom, 'H', left],
        ['C', mix(15, 12.8), bottom, 0.5, mix(76, 43.2), 0.5, shapeHeight / 2],
        ['C', 0.5, mix(19, 12.8), mix(15, 12.8), 0.5, left, 0.5, 'Z'],
      ].flat().join(' '));
    }

    function measure() {
      const styles = getComputedStyle(header);
      width = outline.clientWidth;
      brandEnd = parseFloat(styles.getPropertyValue('--brand-end'));
      logoTop = parseFloat(styles.getPropertyValue('--logo-initial-top'));
      logoBox = parseFloat(styles.getPropertyValue('--logo-initial-box'));
      logoHeight = parseFloat(styles.getPropertyValue('--logo-initial-height'));
      draw();
    }

    function finishTransition() {
      cancelAnimationFrame(frame);
      progress = Number(compact);
      draw();
    }

    function onScroll() {
      const next = compact ? window.scrollY > 80 : window.scrollY >= 100;
      if (next === compact) return;

      compact = next;
      if (reducedMotion.matches) {
        finishTransition();
        return;
      }

      cancelAnimationFrame(frame);
      const start = performance.now();
      const from = progress;
      const to = Number(compact);

      function animate(now) {
        const elapsed = Math.min(1, Math.max(0, (now - start) / 350));
        const eased = elapsed < 0.5 ? 4 * elapsed ** 3 : 1 - (-2 * elapsed + 2) ** 3 / 2;
        progress = from + (to - from) * eased;
        draw();
        if (elapsed < 1) frame = requestAnimationFrame(animate);
      }

      frame = requestAnimationFrame(animate);
    }

    measure();
    const observer = new ResizeObserver(() => {
      if (width !== outline.clientWidth) measure();
    });
    observer.observe(outline);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    reducedMotion.addEventListener('change', finishTransition);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      reducedMotion.removeEventListener('change', finishTransition);
    };
  }, []);

  return <svg ref={outlineRef} className="header__outline" aria-hidden="true"><path ref={pathRef} /></svg>;
}

function LanguageSwitch() {
  const { idioma, setIdioma, t, languages } = useIdioma();

  return (
    <div className="header__language" data-selected={idioma} role="group" aria-label={t.header.idioma}>
      {languages.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={label}
          aria-pressed={idioma === code}
          onClick={() => setIdioma(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function DropdownMenu({ label, links, active, expanded, onToggle, listRef }) {
  const menuId = useId();
  const { t } = useIdioma();

  return (
    <li ref={listRef} className="header__projects" data-expanded={expanded}>
      <button
        className={'header__project-toggle' + (active ? ' is-active' : '')}
        type="button"
        aria-expanded={expanded}
        aria-controls={menuId}
        onClick={onToggle}
      >
        {label}<LuChevronDown aria-hidden="true" />
      </button>
      <div id={menuId} className="header__project-menu" inert={!expanded}>
        <ul className="header__project-links">
          {links.map(([to, key, icon]) => {
            const Icon = icon;
            return (
              <li key={to}>
                <NavLink to={to} state={{ scrollToTop: true }}>
                  <Icon aria-hidden="true" />
                  <span>{t.header[key]}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export default function Header({ customNavItems, showDefaultNav = true, customLogoAction, className = '' }) {
  const { t } = useIdioma();
  const location = useLocation();
  const mobileMenuId = useId();
  const headerRef = useRef(null);
  const panelRef = useRef(null);
  const toggleRef = useRef(null);
  const desktopProjectsRef = useRef(null);
  const desktopPropertiesRef = useRef(null);
  const [openMenuFor, setOpenMenuFor] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeHomeSection, setActiveHomeSection] = useState('inicio');
  const isHome = location.pathname === '/';
  const menuOpen = openMenuFor === location.key;
  const activeDropdown = openDropdown?.key === location.key ? openDropdown.menu : null;
  const projectsOpen = activeDropdown === 'projects';
  const propertiesOpen = activeDropdown === 'properties';
  const showNavigation = Boolean(customNavItems || showDefaultNav);

  useEffect(() => {
    if (!isHome) return;

    const updateActiveSection = () => {
      const marker = getNavigationMarker();
      const current = homeSections.findLast(([id]) => (
        document.getElementById(id)?.getBoundingClientRect().top <= marker
      ));
      setActiveHomeSection(current?.[1] || 'inicio');
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [isHome]);

  const closeMenus = useCallback(() => {
    setOpenMenuFor(null);
    setOpenDropdown(null);
  }, []);

  const closeMobile = useCallback(() => {
    toggleRef.current?.focus({ preventScroll: true });
    closeMenus();
  }, [closeMenus]);

  useLayoutEffect(() => {
    if (!menuOpen) return;

    const outsideElements = [];
    let layer = headerRef.current;
    const root = document.getElementById('root');

    while (layer && layer !== root && layer.parentElement) {
      for (const sibling of layer.parentElement.children) {
        if (sibling !== layer && sibling instanceof HTMLElement && sibling.tagName !== 'DIALOG' && !sibling.inert) {
          sibling.inert = true;
          outsideElements.push(sibling);
        }
      }
      layer = layer.parentElement;
    }

    const focusFrame = requestAnimationFrame(() => {
      panelRef.current?.querySelector('a, button')?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(focusFrame);
      for (const sibling of outsideElements) sibling.inert = false;
    };
  }, [menuOpen]);

  useEffect(() => {
    const mobile = window.matchMedia(mobileQuery);
    const activeDesktopRef = activeDropdown === 'properties' ? desktopPropertiesRef : desktopProjectsRef;
    const closeOutside = (event) => {
      if (menuOpen) {
        if (!headerRef.current.contains(event.target)) closeMenus();
      } else if (activeDropdown && !activeDesktopRef.current?.contains(event.target)) {
        setOpenDropdown(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest?.('dialog[open]')) return;
      if (menuOpen) {
        event.preventDefault();
        closeMobile();
      } else if (activeDropdown) {
        event.preventDefault();
        setOpenDropdown(null);
        activeDesktopRef.current?.querySelector('button')?.focus({ preventScroll: true });
      }
    };

    mobile.addEventListener('change', closeMenus);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      mobile.removeEventListener('change', closeMenus);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [activeDropdown, closeMenus, closeMobile, menuOpen]);

  function toggleMobile() {
    if (menuOpen) {
      closeMobile();
    } else {
      setOpenDropdown(null);
      setOpenMenuFor(location.key);
    }
  }

  function toggleDropdown(menu) {
    setOpenDropdown(activeDropdown === menu ? null : { key: location.key, menu });
  }

  const propertiesActive = location.pathname === '/casas-lujo'
    || location.pathname === '/propiedades'
    || location.pathname.startsWith('/propiedades/');
  const projectsActive = isHome
    ? activeHomeSection === 'proyectos'
    : !(propertiesActive || location.pathname === '/nosotros');
  const customItems = customNavItems && Children.toArray(customNavItems.props.children);
  const customContact = customItems?.find((item) => item.props['data-header-contact']);
  const contactLink = customContact?.props.children;
  const items = customItems?.filter((item) => item !== customContact) || [
    <li key="inicio">
      <Link to="/" state={{ scrollToTop: true }} aria-current={isHome && activeHomeSection === 'inicio' ? 'page' : undefined}>
        {t.header.inicio}
      </Link>
    </li>,
    <li key="nosotros">
      <Link
        to="/"
        state={{ seccionDestino: 'stats' }}
        aria-current={location.pathname === '/nosotros' ? 'page' : isHome && activeHomeSection === 'nosotros' ? 'location' : undefined}
      >
        {t.header.nosotros}
      </Link>
    </li>,
  ];

  function navigationItems(isMobile) {
    const projects = (
      <DropdownMenu
        key="catalogo"
        label={t.header.proyectos}
        links={projectLinks}
        active={projectsActive}
        expanded={projectsOpen && isMobile === menuOpen}
        listRef={isMobile ? undefined : desktopProjectsRef}
        onToggle={() => toggleDropdown('projects')}
      />
    );
    const properties = (
      <DropdownMenu
        key="propiedades"
        label={t.header.propiedades}
        links={propertyLinks}
        active={propertiesActive}
        expanded={propertiesOpen && isMobile === menuOpen}
        listRef={isMobile ? undefined : desktopPropertiesRef}
        onToggle={() => toggleDropdown('properties')}
      />
    );
    return [...items.slice(0, 1), projects, properties, ...items.slice(1)];
  }

  const logoImage = <img src={logo} alt="Constructora Casas & Lotes S.A.S. - L.L.C." width="231" height="114" />;

  return (
    <header
      ref={headerRef}
      className={['site-header', isHome && 'site-header--overlay', className].filter(Boolean).join(' ')}
      id="header"
      data-menu-open={menuOpen}
    >
      <div className="header__container">
        <HeaderOutline />
        {customLogoAction ? (
          <button type="button" className="header__brand" onClick={() => { customLogoAction(); closeMenus(); }}>
            {logoImage}
          </button>
        ) : (
          <Link to="/" state={{ scrollToTop: true }} className="header__brand" onClick={closeMenus}>{logoImage}</Link>
        )}

        {showNavigation && (
          <nav
            className="header__nav"
            aria-label={t.header.navegacion}
            onClick={(event) => { if (event.target.closest('a')) closeMenus(); }}
          >
            <ul className="nav-items">{navigationItems(false)}</ul>
          </nav>
        )}

        <div className="header__actions">
          <LanguageSwitch />
          {contactLink ? cloneElement(contactLink, {
            className: 'header__cta',
            'aria-current': customContact.props.className === 'active' ? 'location' : undefined,
            onClick: (event) => { contactLink.props.onClick?.(event); closeMenus(); },
          }) : showDefaultNav && (
            <Link
              className="header__cta"
              to="/"
              state={{ seccionDestino: 'expertos' }}
              onClick={closeMenus}
              aria-current={isHome && activeHomeSection === 'contactanos' ? 'location' : undefined}
            >
              {t.header.contactanos}
            </Link>
          )}
          {showNavigation && (
            <button
              ref={toggleRef}
              className="header__toggle"
              type="button"
              aria-expanded={menuOpen}
              aria-controls={mobileMenuId}
              aria-label={menuOpen ? t.header.cerrar_menu : t.header.abrir_menu}
              onClick={toggleMobile}
            >
              <span aria-hidden="true" /><span aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {showNavigation && (
        <>
          <div className="header__shade" aria-hidden="true" onClick={closeMobile} />
          <nav
            ref={panelRef}
            id={mobileMenuId}
            className="header__panel"
            aria-label={t.header.navegacion_movil}
            inert={!menuOpen}
            onClick={(event) => { if (event.target.closest('a')) closeMobile(); }}
          >
            <div className="header__panel-navigation">
              <p className="header__panel-label" aria-hidden="true">{t.header.titulo_menu}</p>
              <ul className="nav-items">{navigationItems(true)}</ul>
            </div>
            <div className="header__panel-language">
              <span aria-hidden="true">{t.header.idioma}</span>
              <LanguageSwitch />
            </div>
          </nav>
        </>
      )}
    </header>
  );
}

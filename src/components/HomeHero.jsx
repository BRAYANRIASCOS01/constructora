import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowLeft, LuArrowRight, LuMapPin, LuPause, LuPlay } from 'react-icons/lu';
import { useIdioma } from '../context/IdiomaContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useWhatsApp } from '../hooks/useWhatsApp';
import { featuredProjects } from '../utils/homeHeroSlides';
import HomeHeroOutline from './HomeHeroOutline';
import '../styles/HomeHero.css';

const interval = 7000;
const layouts = [
  ['mobile', '(max-width: 720px)'],
  ['tablet-portrait', '(min-width: 721px) and (max-width: 1100px) and (orientation: portrait)'],
  ['desktop', '(min-width: 1101px)'],
];
const imageSizes = '(max-width: 720px) 90vw, (max-width: 1100px) and (orientation: portrait) 90vw, (max-width: 1100px) 55vw, (max-width: 1875px) 60vw, 1140px';
const formatNumber = (number) => String(number).padStart(2, '0');
const count = featuredProjects.length;
const getLayout = () => layouts.find(([, query]) => window.matchMedia(query).matches)?.[0] ?? 'tablet-landscape';

function subscribeToLayout(onChange) {
  const queries = layouts.map(([, query]) => window.matchMedia(query));
  for (const query of queries) query.addEventListener('change', onChange);
  return () => {
    for (const query of queries) query.removeEventListener('change', onChange);
  };
}

export default function HomeHero() {
  const { t } = useIdioma();
  const labels = t.slider_portada;
  const { openWhatsApp } = useWhatsApp();
  const heroRef = useRef(null);
  const timeFill = useRef(null);
  const elapsed = useRef(0);
  const [{ activeIndex, previousIndex }, setSlide] = useState({ activeIndex: 0, previousIndex: null });
  const [firstPhotoSettled, setFirstPhotoSettled] = useState(false);
  const [playing, setPlaying] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageAvailable, setPageAvailable] = useState(false);
  const reducedMotion = useReducedMotion();
  const layout = useSyncExternalStore(subscribeToLayout, getLayout);
  const mobile = layout === 'mobile';
  const stacked = mobile || layout === 'tablet-portrait';
  const curved = mobile || layout === 'desktop';
  const project = featuredProjects[activeIndex];
  const autoplay = playing ?? !reducedMotion;
  const running = autoplay && firstPhotoSettled && inView && pageAvailable && !hovered && !keyboardFocus;

  useEffect(() => {
    const hero = heroRef.current;
    const syncAvailability = () => setPageAvailable(document.visibilityState === 'visible' && !hero.inert);

    const intersection = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.2), { threshold: 0.2 });
    const menuObserver = new MutationObserver(syncAvailability);
    intersection.observe(hero);
    menuObserver.observe(hero, { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('visibilitychange', syncAvailability);
    syncAvailability();

    return () => {
      intersection.disconnect();
      menuObserver.disconnect();
      document.removeEventListener('visibilitychange', syncAvailability);
    };
  }, []);

  useEffect(() => {
    if (!running) return;

    let last = performance.now();
    let frame;

    function tick(now) {
      elapsed.current = Math.min(interval, elapsed.current + Math.max(0, now - last));
      last = now;
      if (timeFill.current) timeFill.current.style.transform = 'scaleX(' + elapsed.current / interval + ')';

      if (elapsed.current >= interval) {
        elapsed.current = 0;
        if (timeFill.current) timeFill.current.style.transform = 'scaleX(0)';
        setSlide(({ activeIndex: index }) => ({ activeIndex: (index + 1) % count, previousIndex: index }));
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, activeIndex]);

  function changeSlide(direction) {
    elapsed.current = 0;
    if (timeFill.current) timeFill.current.style.transform = 'scaleX(0)';
    setSlide(({ activeIndex: index }) => ({
      activeIndex: (index + direction + count) % count,
      previousIndex: index,
    }));
  }

  function handleGalleryKey(event) {
    if (!event.target.closest('.home-gallery__frame, .home-gallery__controls')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    setKeyboardFocus(!event.target.matches('.home-gallery__playback'));
    changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function updateKeyboardFocus(target) {
    setKeyboardFocus(Boolean(
      target instanceof HTMLElement
      && heroRef.current.contains(target)
      && target.matches(':focus-visible')
      && !target.matches('.home-gallery__playback')
    ));
  }

  const contactButton = (
    <button key="contact" type="button" className="home-hero__cta" onClick={() => openWhatsApp()}>
      {labels.whatsapp}<LuArrowRight aria-hidden="true" />
    </button>
  );

  const controls = (
    <div key="controls" className="home-gallery__controls" role="group" aria-label={labels.galeria}>
      <p className="home-gallery__count" aria-live={running ? 'off' : 'polite'} aria-atomic="true">
        <strong>{formatNumber(activeIndex + 1)}</strong><span> / {formatNumber(count)}</span>
        <span className="home-hero__visually-hidden"> {project.name}</span>
      </p>
      <span className="home-gallery__progress" aria-hidden="true">
        <span style={{ width: 100 / count + '%', transform: 'translateX(' + activeIndex * 100 + '%)' }} />
      </span>
      <div className="home-gallery__buttons">
        <button type="button" className="home-gallery__previous" aria-label={labels.anterior} onClick={() => changeSlide(-1)}>
          <LuArrowLeft aria-hidden="true" />
        </button>
        <button type="button" className="home-gallery__next" aria-label={labels.siguiente} onClick={() => changeSlide(1)}>
          <LuArrowRight aria-hidden="true" />
        </button>
        <button type="button" className="home-gallery__playback" aria-label={autoplay ? labels.pausar : labels.reproducir} onClick={() => setPlaying(!autoplay)}>
          {autoplay ? <LuPause aria-hidden="true" /> : <LuPlay aria-hidden="true" />}
        </button>
      </div>
      <span className="home-gallery__timebar" aria-hidden="true">
        <span ref={(element) => {
          timeFill.current = element;
          if (element) element.style.transform = 'scaleX(' + elapsed.current / interval + ')';
        }} />
      </span>
    </div>
  );

  const copy = (
    <div key="copy" className="home-hero__copy">
      <p className="home-hero__eyebrow">{labels.etiqueta}</p>
      <h1 id="home-title">
        {labels.titulo}{' '}
        <span>{labels.titulo_destacado}</span>
      </h1>
      <p className="home-hero__description">{labels.descripcion}</p>
      {!mobile && contactButton}
      <p className="home-hero__location"><LuMapPin aria-hidden="true" />{t.proyectos[project.locationKey]}</p>
      {!stacked && controls}
    </div>
  );

  const photo = (
    <figure key="photo"
      className="home-gallery__frame"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
    >
      {featuredProjects.map(({ name, photo }, index) => {
        const active = index === activeIndex;
        const previous = index === previousIndex;
        const activeClass = previousIndex === null ? 'is-current' : 'is-current is-entering';
        if (index !== 0 && !active && !previous && !firstPhotoSettled) return null;
        return (
          <img
            key={name}
            {...photo}
            sizes={imageSizes}
            width="1600"
            height="900"
            alt={labels.vista_aerea + ' ' + name}
            aria-hidden={!active}
            className={active ? activeClass : previous ? 'is-previous' : undefined}
            fetchPriority={index === 0 ? 'high' : 'low'}
            decoding="async"
            onLoad={index === 0 ? () => setFirstPhotoSettled(true) : undefined}
            onError={index === 0 ? () => setFirstPhotoSettled(true) : undefined}
          />
        );
      })}
      <figcaption>
        <Link className="home-gallery__project" to={project.to}>
          <span className="home-gallery__label">{labels.destacado}</span>
          <span className="home-gallery__name">{project.name}</span>
          <span className="home-gallery__project-arrow" aria-hidden="true">
            <span /><LuArrowRight />
          </span>
        </Link>
      </figcaption>
    </figure>
  );

  return (
    <section
      ref={heroRef}
      id="inicio"
      className={curved ? 'home-hero home-hero--curved' : 'home-hero'}
      aria-labelledby="home-title"
      onKeyDown={handleGalleryKey}
      onFocus={(event) => updateKeyboardFocus(event.target)}
      onBlur={(event) => updateKeyboardFocus(event.relatedTarget)}
    >
      {curved && <HomeHeroOutline mobile={mobile} reducedMotion={reducedMotion} />}
      {stacked ? [photo, controls, copy, mobile && contactButton] : [copy, photo]}
    </section>
  );
}

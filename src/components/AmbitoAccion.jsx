import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useIdioma } from '../context/IdiomaContext';
import ambitos from '../utils/ambitos';
import '../styles/AmbitoAccion.css';

const hoverMediaQuery = '(hover: hover) and (pointer: fine)';
const hoverDelay = 120;

export default function AmbitoAccion() {
  const { t } = useIdioma();
  const copy = t.ambito;
  const id = useId();
  const accordionRef = useRef(null);
  const hover = useRef({ timer: undefined, index: null, point: null });
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const pendingHover = hover.current;
    return () => window.clearTimeout(pendingHover.timer);
  }, []);

  function cancelHover() {
    window.clearTimeout(hover.current.timer);
    hover.current.index = null;
  }

  function activate(index) {
    cancelHover();
    setActiveIndex(index);
  }

  function handlePointerMove(event, index) {
    if (event.pointerType !== 'mouse' || !window.matchMedia(hoverMediaQuery).matches) return;

    const pending = hover.current;
    const { clientX, clientY, currentTarget: fold } = event;
    if (pending.point?.x === clientX && pending.point.y === clientY) return;
    pending.point = { x: clientX, y: clientY };

    if (index === activeIndex) {
      cancelHover();
      return;
    }
    if (index === pending.index) return;

    cancelHover();
    pending.index = index;
    pending.timer = window.setTimeout(() => {
      const { x, y } = pending.point;
      const target = document.elementFromPoint(x, y);
      // Avoid hiding the destination while a keyboard user has it focused.
      const linkIsFocused = accordionRef.current?.contains(document.activeElement)
        && document.activeElement.matches('.portfolio__link:focus-visible');
      if (fold.contains(target) && !linkIsFocused) activate(index);
      else cancelHover();
    }, hoverDelay);
  }

  function handlePointerLeave() {
    cancelHover();
    hover.current.point = null;
  }

  function handleKeyDown(event, index) {
    const offsets = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
    const lastIndex = ambitos.length - 1;
    let nextIndex;

    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = lastIndex;
    else if (Object.hasOwn(offsets, event.key)) {
      nextIndex = (index + offsets[event.key] + ambitos.length) % ambitos.length;
    } else return;

    event.preventDefault();
    activate(nextIndex);
    accordionRef.current.querySelectorAll('.portfolio__toggle')[nextIndex]?.focus();
  }

  return (
    <section id="ambito" className="portfolio" aria-labelledby={id + '-heading'}>
      <div className="portfolio__frame">
        <div className="portfolio__divider" aria-hidden="true">
          <svg viewBox="0 0 120 35" fill="none">
            <path
              d="M1 30 14 14 29 14 37 6 51 7 62 1 88 7 88 0 96 0 96 11 103 11 119 30H85L62 1 38 30M14 14 23 30H1M37 6 49 20M29 14 38 23"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth=".75"
            />
          </svg>
        </div>
        <div className="portfolio__panel">
          <header className="portfolio__header">
            <div>
              <p className="portfolio__eyebrow">Casas &amp; Lotes</p>
              <h2 id={id + '-heading'}>{copy.title}</h2>
            </div>
            <p className="portfolio__intro">{copy.intro}</p>
          </header>

          <div
            className="portfolio__accordion"
            role="group"
            aria-label={copy.categoriesLabel}
            ref={accordionRef}
            onPointerLeave={handlePointerLeave}
            onPointerDown={cancelHover}
          >
            {ambitos.map(({ key, image, route, openCrop, closedCrop }, index) => {
              const active = index === activeIndex;
              const category = copy[key];
              const detailId = id + '-detail-' + key;

              return (
                <article
                  key={key}
                  className="portfolio__fold"
                  data-active={active}
                  onPointerMove={(event) => handlePointerMove(event, index)}
                  style={{ '--portfolio-open-crop': openCrop, '--portfolio-closed-crop': closedCrop }}
                >
                  <img className="portfolio__photo" src={image} alt="" loading="lazy" decoding="async" />
                  <button
                    className="portfolio__toggle"
                    type="button"
                    aria-expanded={active}
                    aria-controls={detailId}
                    aria-label={category.name}
                    onClick={() => activate(index)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(':focus-visible')) activate(index);
                    }}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="portfolio__number" aria-hidden="true">0{index + 1}<span> /</span></span>
                    <span className="portfolio__label">{category.name}</span>
                  </button>

                  <div id={detailId} className="portfolio__detail" inert={!active}>
                    <p className="portfolio__eyebrow">{category.eyebrow}</p>
                    <h3>{category.name}</h3>
                    <p className="portfolio__description">{category.description}</p>
                    <Link className="portfolio__link" to={route}>
                      {category.action}
                      <svg width="23" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
                        <path d="M1 9h21m-7-7 7 7-7 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
                      </svg>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

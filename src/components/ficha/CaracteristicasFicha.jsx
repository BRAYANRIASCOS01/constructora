import { useId, useRef, useState } from 'react';
import { FiChevronRight, FiMaximize } from 'react-icons/fi';
import VisorFicha from './VisorFicha';

export default function CaracteristicasFicha({ data, content, ui }) {
  const baseId = useId();
  const tabs = useRef([]);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const { items } = data;

  function imageAlt({ title, imageAlt: alt }) {
    return alt || content.imageAlt?.replace('{title}', title) || title;
  }

  function handleTabs(event) {
    const last = items.length - 1;
    const indexes = {
      ArrowLeft: (active + last) % items.length,
      ArrowRight: (active + 1) % items.length,
      ArrowUp: (active + last) % items.length,
      ArrowDown: (active + 1) % items.length,
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(indexes, event.key)) return;
    event.preventDefault();
    const next = indexes[event.key];
    setActive(next);
    tabs.current[next].focus();
  }

  function showImage(item) {
    setZoomed(false);
    setExpanded(item);
  }

  return (
    <>
      <div className="ficha-features">
        <div className="ficha-features__tabs" role="tablist" aria-label={content.title} onKeyDown={handleTabs}>
          {items.map(({ id }, index) => (
            <button
              type="button"
              role="tab"
              id={baseId + '-tab-' + id}
              aria-controls={baseId + '-panel-' + id}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              ref={(el) => { tabs.current[index] = el; }}
              key={id}
              onClick={() => setActive(index)}
            >
              <span>{content.items[id].title}</span> <FiChevronRight aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="ficha-features__panels">
          {items.map((item, index) => {
            const { id, image } = item;
            const text = content.items[id];
            return (
              <article
                className="ficha-feature"
                id={baseId + '-panel-' + id}
                role="tabpanel"
                aria-labelledby={baseId + '-tab-' + id}
                tabIndex={0}
                hidden={active !== index}
                key={id}
              >
                <figure className="ficha-feature__media">
                  <div className="ficha-feature__image">
                    <img src={image.src} width={image.width} height={image.height} alt={imageAlt(text)} loading="lazy" decoding="async" />
                  </div>
                  <button type="button" className="ficha-expand" aria-haspopup="dialog" onClick={() => showImage(item)}>
                    {ui.openImage} <FiMaximize aria-hidden="true" />
                  </button>
                </figure>
                <div className="ficha-feature__copy">
                  {text.category && <p className="ficha-kicker">{text.category}</p>}
                  <h3>{text.title}</h3>
                  <p>{text.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <p className="ficha-note">{content.note}</p>
      {expanded && (
        <VisorFicha title={content.items[expanded.id].title} closeLabel={ui.close} onClose={() => setExpanded(null)}>
          <div className={'ficha-viewer__image' + (zoomed ? ' ficha-viewer__image--zoomed' : '')} tabIndex={zoomed ? 0 : undefined}>
            <img
              src={expanded.image.src}
              width={expanded.image.width}
              height={expanded.image.height}
              alt={imageAlt(content.items[expanded.id])}
            />
          </div>
          <div className="ficha-viewer__bar ficha-viewer__bar--bottom">
            <button className="ficha-expand" type="button" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
              {ui.zoomImage}
            </button>
          </div>
        </VisorFicha>
      )}
    </>
  );
}

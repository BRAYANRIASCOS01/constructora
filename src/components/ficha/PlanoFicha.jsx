import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowUpRight, FiMaximize, FiMinus, FiPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import VisorFicha from './VisorFicha';

export default function PlanoFicha({ data, content, ui, consult, children }) {
  const viewportRef = useRef(null);
  const focusPoint = useRef(null);
  const [fitWidth, setFitWidth] = useState(0);
  const [scale, setScale] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const { image } = data;
  const area = content.area || data.area;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFitWidth(Math.floor(Math.min(width, height * image.width / image.height)));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [image.width, image.height]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const point = focusPoint.current;
    if (!point) return;

    viewport.scrollLeft = scale === 1 ? 0 : point.x * viewport.scrollWidth - viewport.clientWidth / 2;
    viewport.scrollTop = scale === 1 ? 0 : point.y * viewport.scrollHeight - viewport.clientHeight / 2;
    focusPoint.current = null;
  }, [scale]);

  function zoom(next) {
    if (scale === next) return;
    const viewport = viewportRef.current;
    focusPoint.current = {
      x: (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth,
      y: (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight,
    };
    setScale(next);
  }

  return (
    <>
      <div className="ficha-plan">
        <figure className="ficha-plan__figure">
          <div className="ficha-plan__toolbar">
            <div>
              <strong>{content.title}</strong>
              <span>{content.imageLabel}</span>
            </div>
            <div className="ficha-tools" role="group" aria-label={ui.planControls}>
              <button className="ficha-icon-button" type="button" aria-label={ui.zoomOut} disabled={scale <= 1} onClick={() => zoom(scale - 0.25)}>
                <FiMinus aria-hidden="true" />
              </button>
              <button className="ficha-icon-button ficha-plan__reset" type="button" title={ui.resetZoom} onClick={() => zoom(1)}>
                {scale * 100}%
              </button>
              <button className="ficha-icon-button" type="button" aria-label={ui.zoomIn} disabled={scale >= 3} onClick={() => zoom(scale + 0.25)}>
                <FiPlus aria-hidden="true" />
              </button>
              <button className="ficha-icon-button" type="button" aria-label={ui.openPlan} aria-haspopup="dialog" onClick={() => setExpanded(true)}>
                <FiMaximize aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="ficha-plan__viewport" ref={viewportRef} tabIndex={0} role="region" aria-label={ui.planViewport}>
            <div className="ficha-plan__canvas">
              <img
                src={image.src}
                width={image.width}
                height={image.height}
                style={{ width: fitWidth ? fitWidth * scale : '100%' }}
                alt={content.imageAlt}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <figcaption>{content.note}</figcaption>
        </figure>
        <aside className="ficha-plan__summary">
          <span className="ficha-kicker">{content.panelLabel}</span>
          <h3>{content.panelTitle}</h3>
          {area && (
            <dl>
              <div className="ficha-plan__area">
                <dt>{content.areaLabel}</dt>
                <dd>{area}</dd>
              </div>
            </dl>
          )}
          <p>{content.panelDescription}</p>
          {children}
          {consult && (
            <Link className={children ? 'ficha-button ficha-button--secondary' : 'ficha-button'} to={consult.href} onClick={consult.onClick}>
              {ui.consult} <FiArrowUpRight aria-hidden="true" />
            </Link>
          )}
        </aside>
      </div>
      {expanded && (
        <VisorFicha title={content.title} closeLabel={ui.close} onClose={() => setExpanded(false)}>
          <div className="ficha-viewer__image">
            <img src={image.src} width={image.width} height={image.height} alt={content.imageAlt} />
          </div>
        </VisorFicha>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import '../styles/UbicacionMaps.css';
import { useIdioma } from '../context/IdiomaContext';

/**
 * Renders a reusable Google Maps embed that preloads ahead of viewport entry
 * and displays an animated skeleton overlay until the iframe finishes loading.
 */
export default function MapaIframeReutilizable({
  mapSrc,
  title = 'Mapa de Ubicación',
  width,
  height,
}) {
  const { t } = useIdioma();
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
  }, [mapSrc]);

  useEffect(() => {
    if (!mapSrc || shouldLoad) return;

    let observer;
    let idleId;
    let timeoutId;

    const triggerLoad = () => setShouldLoad(true);

    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerLoad();
            observer?.disconnect();
          }
        },
        { rootMargin: '1200px 0px', threshold: 0 }
      );
      observer.observe(containerRef.current);
    } else {
      triggerLoad();
    }

    if (typeof window !== 'undefined') {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(triggerLoad, { timeout: 2000 });
      } else {
        timeoutId = window.setTimeout(triggerLoad, 1200);
      }
    }

    return () => {
      observer?.disconnect();
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [mapSrc, shouldLoad]);

  if (!mapSrc) {
    console.error("MapaIframeReutilizable: Se requiere la prop 'mapSrc'.");
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'red',
          padding: '2rem',
        }}
      >
        Error: No se ha proporcionado la URL del mapa.
      </div>
    );
  }

  const wrapperStyle = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  };

  return (
    <div className="mapa-iframe-container" ref={containerRef}>
      <h2>{t.textMapa.titulo}</h2>
      <div
        className="mapa-frame-wrapper"
        style={wrapperStyle}
        aria-busy={!isLoaded}
      >
        {!isLoaded && (
          <div className="mapa-skeleton" role="status" aria-live="polite">
            <span className="mapa-skeleton-spinner" aria-hidden="true" />
            <span className="mapa-skeleton-text">
              {t.textMapa?.cargando || 'Cargando mapa...'}
            </span>
          </div>
        )}
        {shouldLoad && (
          <iframe
            className={`iframeMapa ${isLoaded ? 'iframeMapa--loaded' : ''}`}
            src={mapSrc}
            allowFullScreen
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            title={title}
            onLoad={() => setIsLoaded(true)}
          >
            Tu navegador no soporta iframes. Puedes ver el mapa en Google Maps directamente.
          </iframe>
        )}
      </div>
    </div>
  );
}

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { FiCamera } from 'react-icons/fi';
import './MapaInteractivo.css';

const zoomLevels = [1, 1.25, 1.5, 2, 2.5, 3];
const preferredLotZoom = 2;
const lotViewportShare = 0.68;

function getBounds(points) {
  const vertices = points.trim().split(/\s+/).map((vertex) => vertex.split(',').map(Number));
  const xCoords = vertices.map(([x]) => x);
  const yCoords = vertices.map(([, y]) => y);
  const x = Math.min(...xCoords);
  const y = Math.min(...yCoords);
  return { x, y, width: Math.max(...xCoords) - x, height: Math.max(...yCoords) - y };
}

function AerialDetail({ image, item, copy }) {
  const bounds = getBounds(item.points);
  const padding = Math.max(bounds.width, bounds.height) * 0.22;
  const crop = [
    bounds.x - padding,
    bounds.y - padding,
    bounds.width + padding * 2,
    bounds.height + padding * 2,
  ].join(' ');

  return (
    <details className="mapa-interactivo__extra">
      <summary>{copy.title}</summary>
      <figure>
        <svg viewBox={crop} role="img" aria-label={copy.imageLabel}>
          <image href={image.src} width={image.width} height={image.height} preserveAspectRatio="none" />
          <polygon points={item.points} />
        </svg>
        <figcaption>{copy.caption(item.zone)}</figcaption>
      </figure>
      <p>{copy.reference}</p>
    </details>
  );
}

function centerMap(viewport, x, y) {
  viewport.scrollLeft = viewport.scrollWidth * x - viewport.clientWidth / 2;
  viewport.scrollTop = viewport.scrollHeight * y - viewport.clientHeight / 2;
}

export default function MapaInteractivo({ image, viewBox, layers, copy }) {
  const [layerId, setLayerId] = useState(layers[0].id);
  const [showOverlay, setShowOverlay] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [zoomIndex, setZoomIndex] = useState(0);
  const selectedChoice = useRef(null);
  const detailPanel = useRef(null);
  const detailHeadingId = useId();
  const mapViewport = useRef(null);
  const nextCenter = useRef(null);
  const dragStart = useRef(null);
  const layer = layers.find(({ id }) => id === layerId);
  const selected = layer.items.find(({ id }) => id === selectedId);
  const details = layer.details(selected);
  const panorama = selected && layer.panorama?.lotId === selected.id ? layer.panorama : null;
  const [mapX, mapY, mapWidth, mapHeight] = viewBox.trim().split(/[\s,]+/).map(Number);
  const zoom = zoomLevels[zoomIndex];
  const isZoomed = zoomIndex > 0;

  useLayoutEffect(() => {
    if (nextCenter.current) {
      centerMap(mapViewport.current, ...nextCenter.current);
      nextCenter.current = null;
    }
  }, [zoomIndex]);

  function setMapView(index, center) {
    if (index === zoomIndex) {
      centerMap(mapViewport.current, ...center);
      return;
    }
    nextCenter.current = center;
    setZoomIndex(index);
  }

  function changeZoom(index) {
    const viewport = mapViewport.current;
    let center = [
      (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth,
      (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight,
    ];
    if (index > zoomIndex && showOverlay && selected) {
      const x = (selected.labelX - mapX) / mapWidth;
      const y = (selected.labelY - mapY) / mapHeight;
      const offsetX = x * viewport.scrollWidth - viewport.scrollLeft;
      const offsetY = y * viewport.scrollHeight - viewport.scrollTop;
      if (offsetX >= 0 && offsetX <= viewport.clientWidth && offsetY >= 0 && offsetY <= viewport.clientHeight) {
        center = [x, y];
      }
    }
    setMapView(index, center);
  }

  function startPan(event) {
    if (!isZoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrollLeft: event.currentTarget.scrollLeft,
      scrollTop: event.currentTarget.scrollTop,
    };
  }

  function panMap(event) {
    const start = dragStart.current;
    if (start?.pointerId !== event.pointerId || !(event.buttons & 1)) return;
    const viewport = event.currentTarget;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!viewport.hasPointerCapture(event.pointerId)) {
      if (Math.hypot(x, y) < 5) return;
      viewport.setPointerCapture(event.pointerId);
    }
    viewport.scrollLeft = start.scrollLeft - x;
    viewport.scrollTop = start.scrollTop - y;
  }

  function endPan() {
    dragStart.current = null;
  }

  function selectLayer(id) {
    if (id !== layerId) setSelectedId(null);
    setLayerId(id);
    setShowOverlay(true);
  }

  function selectItem(id) {
    setShowOverlay(true);
    setSelectedId(id);
  }

  function selectAndLocateItem(item, fromPanel = false) {
    selectItem(item.id);
    if (layer.focusSelection) {
      const bounds = getBounds(item.points);
      const fitLimit = Math.min(
        preferredLotZoom,
        lotViewportShare * mapWidth / bounds.width,
        lotViewportShare * mapHeight / bounds.height,
      );
      const target = Math.max(0, zoomLevels.findLastIndex((level) => level <= fitLimit));
      setMapView(target, [
        (bounds.x + bounds.width / 2 - mapX) / mapWidth,
        (bounds.y + bounds.height / 2 - mapY) / mapHeight,
      ]);
    } else if (fromPanel && isZoomed) {
      setMapView(zoomIndex, [
        (item.labelX - mapX) / mapWidth,
        (item.labelY - mapY) / mapHeight,
      ]);
    }
  }

  function showOverview() {
    selectItem(null);
    setMapView(0, [0.5, 0.5]);
  }

  function goToDetails() {
    detailPanel.current?.focus({ preventScroll: true });
    detailPanel.current?.scrollIntoView({ block: 'start' });
  }

  function clearSelection() {
    selectedChoice.current?.focus();
    selectItem(null);
  }

  return (
    <section
      className="mapa-interactivo"
      aria-label={copy.explorer}
      data-dense={layer.items.length > 3 || undefined}
    >
      <div className="mapa-interactivo__card">
        <div className="mapa-interactivo__bar">
          <div className="mapa-interactivo__modes" role="group" aria-label={copy.viewMode}>
            {layers.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={showOverlay && layerId === id}
                onClick={() => selectLayer(id)}
              >
                {label}
              </button>
            ))}
            <button type="button" aria-pressed={!showOverlay} onClick={() => setShowOverlay(false)}>
              {copy.photoOnly}
            </button>
          </div>
          <div className="mapa-interactivo__zoom" role="group" aria-label={copy.zoomControls}>
            <button type="button" aria-label={copy.zoomOut} disabled={!isZoomed} onClick={() => changeZoom(zoomIndex - 1)}>
              −
            </button>
            <output aria-label={copy.zoomLevel}>{zoom * 100}%</output>
            <button
              type="button"
              aria-label={copy.zoomIn}
              disabled={zoomIndex === zoomLevels.length - 1}
              onClick={() => changeZoom(zoomIndex + 1)}
            >
              +
            </button>
            {layer.overviewLabel ? (
              <button className="mapa-interactivo__zoom-reset" type="button" onClick={showOverview}>
                {layer.overviewLabel}
              </button>
            ) : (
              <button className="mapa-interactivo__zoom-reset" type="button" disabled={!isZoomed} onClick={() => changeZoom(0)}>
                {copy.resetZoom}
              </button>
            )}
          </div>
        </div>

        <div
          className="mapa-interactivo__viewport"
          ref={mapViewport}
          role="region"
          aria-label={copy.aerialView}
          tabIndex={isZoomed ? 0 : undefined}
          data-zoomed={isZoomed || undefined}
          style={{ aspectRatio: mapWidth / mapHeight }}
          onPointerDown={startPan}
          onPointerMove={panMap}
          onPointerUp={endPan}
          onPointerCancel={endPan}
          onLostPointerCapture={endPan}
          onPointerLeave={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) endPan();
          }}
        >
          <svg
            className="mapa-interactivo__view"
            style={{ width: (zoom * 100) + '%' }}
            viewBox={viewBox}
            role={showOverlay ? 'group' : 'img'}
            aria-label={showOverlay ? layer.mapLabel : copy.photoLabel}
          >
            <image
              href={image.src}
              width={image.width}
              height={image.height}
              preserveAspectRatio="none"
            />
            {showOverlay && layer.items.map((item) => (
              <g
                className="mapa-interactivo__zone"
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={copy.selectItem(layer.itemName(item.id))}
                aria-pressed={selectedId === item.id}
                onClick={(event) => {
                  selectAndLocateItem(item);
                  if (!layer.focusSelection && event.detail > 0 && window.matchMedia('(max-width: 690px)').matches) {
                    detailPanel.current?.scrollIntoView({ block: 'start' });
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    selectAndLocateItem(item);
                  }
                }}
              >
                <polygon points={item.points} />
                <text x={item.labelX} y={item.labelY} aria-hidden="true">{item.id}</text>
              </g>
            ))}
            {showOverlay && panorama && (
              <g
                className="mapa-interactivo__camera"
                transform={`translate(${selected.labelX} ${selected.labelY + 19})`}
                role="button"
                tabIndex={0}
                aria-label={panorama.openLabel}
                aria-haspopup="dialog"
                onClick={panorama.onOpen}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    panorama.onOpen();
                  }
                }}
              >
                <rect x="-11" y="-10" width="22" height="22" rx="7" fill="transparent" />
                <circle r="7.5" />
                <FiCamera x={-5} y={-5} size={10} color="#fff" aria-hidden="true" />
              </g>
            )}
          </svg>
        </div>

        {selected && showOverlay && layer.detailLink && (
          <div className="mapa-interactivo__detail-action">
            <button type="button" onClick={goToDetails}>
              {layer.detailLink(selected.id)}
            </button>
          </div>
        )}
        <p className="mapa-interactivo__legend">{layer.legend}</p>
      </div>

      <aside
        className="mapa-interactivo__card mapa-interactivo__panel"
        ref={detailPanel}
        tabIndex={-1}
        aria-labelledby={detailHeadingId}
      >
        <div aria-live="polite" aria-atomic="true">
          <h2 id={detailHeadingId}>{selected ? layer.itemName(selected.id) : layer.emptyTitle}</h2>
          <p>{selected ? layer.description(selected) : layer.emptyDescription}</p>
          {details.length > 0 && (
            <dl className="mapa-interactivo__details" data-summary={layer.summaryCards || undefined}>
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {panorama && (
          <button
            className="mapa-interactivo__media-button"
            type="button"
            aria-haspopup="dialog"
            onClick={panorama.onOpen}
          >
            <FiCamera size={17} aria-hidden="true" />
            {panorama.openLabel}
          </button>
        )}

        {selected && layer.aerialDetail && (
          <AerialDetail key={selected.id} image={image} item={selected} copy={layer.aerialDetail} />
        )}

        <div className="mapa-interactivo__choices" role="group" aria-label={layer.label}>
          {layer.items.map((item) => (
            <button
              key={item.id}
              ref={selectedId === item.id ? selectedChoice : null}
              type="button"
              aria-label={layer.itemName(item.id)}
              aria-pressed={selectedId === item.id}
              onClick={() => selectAndLocateItem(item, true)}
            >
              {layer.shortChoices ? item.id : layer.itemName(item.id)}
            </button>
          ))}
        </div>

        {selected && (
          <button className="mapa-interactivo__reset" type="button" onClick={clearSelection}>
            {copy.clearSelection}
          </button>
        )}
        <p className="mapa-interactivo__note">{copy.note}</p>
      </aside>
    </section>
  );
}

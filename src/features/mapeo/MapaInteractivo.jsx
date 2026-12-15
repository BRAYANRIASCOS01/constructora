import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { FiCamera, FiX } from 'react-icons/fi';
import './MapaInteractivo.css';

const zoomLevels = [1, 1.25, 1.5, 2, 2.5, 3];
const preferredLotZoom = 2;
const lotViewportShare = 0.68;
const cameraMarkerOffset = 19;
const panoramaApproachScale = 1.35;
const mobileLayout = '(max-width: 690px)';

function getBounds(points) {
  const vertices = points.trim().split(/\s+/).map((vertex) => vertex.split(',').map(Number));
  const xCoords = vertices.map(([x]) => x);
  const yCoords = vertices.map(([, y]) => y);
  const x = Math.min(...xCoords);
  const y = Math.min(...yCoords);
  return { x, y, width: Math.max(...xCoords) - x, height: Math.max(...yCoords) - y };
}

function getAerialCrop(item, paddingRatio) {
  const bounds = getBounds(item.points);
  const padding = Math.max(bounds.width, bounds.height) * paddingRatio;
  return [
    bounds.x - padding,
    bounds.y - padding,
    bounds.width + padding * 2,
    bounds.height + padding * 2,
  ].join(' ');
}

function AerialDetail({ image, item, copy }) {
  const crop = getAerialCrop(item, 0.22);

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

function getApproachOffset(anchor, size, frameStart, frameEnd, focus) {
  const min = frameEnd - anchor - (size - anchor) * panoramaApproachScale;
  const max = frameStart + anchor * (panoramaApproachScale - 1);
  return Math.max(min, Math.min(max, focus - anchor));
}

export default function MapaInteractivo({ image, viewBox, layers, copy }) {
  const [layerId, setLayerId] = useState(layers[0].id);
  const [mode, setMode] = useState('overlay');
  const [selectedId, setSelectedId] = useState(null);
  const [zoomIndex, setZoomIndex] = useState(0);
  const selectedChoice = useRef(null);
  const selectedLot = useRef(null);
  const detailPanel = useRef(null);
  const detailHeadingId = useId();
  const mapViewport = useRef(null);
  const mapContent = useRef(null);
  const panoramaApproach = useRef(null);
  const nextCenter = useRef(null);
  const dragStart = useRef(null);
  const layer = layers.find(({ id }) => id === layerId);
  const showOverlay = mode !== 'photo';
  const plan = mode === 'plan' ? layer.plan : null;
  const mapItems = plan?.items ?? layer.items;
  const activeViewBox = plan?.viewBox ?? viewBox;
  const selected = layer.items.find(({ id }) => id === selectedId);
  const selectedGeometry = mapItems.find(({ id }) => id === selectedId);
  const showMobileSheet = Boolean(selected && layer.mobileSheet);
  const details = layer.details(selected);
  const panorama = selected && layer.panorama?.lotId === selected.id ? layer.panorama : null;
  const [mapX, mapY, mapWidth, mapHeight] = activeViewBox.trim().split(/[\s,]+/).map(Number);
  const zoom = zoomLevels[zoomIndex];
  const isZoomed = zoomIndex > 0;

  useLayoutEffect(() => {
    if (nextCenter.current) {
      centerMap(mapViewport.current, ...nextCenter.current);
      nextCenter.current = null;
    }
  }, [zoomIndex, layerId, mode]);

  useLayoutEffect(() => {
    if (!showMobileSheet || !window.matchMedia(mobileLayout).matches) return;

    const viewport = mapViewport.current;
    const visibleTop = (parseFloat(getComputedStyle(viewport).scrollMarginTop) || 0) + 8;
    const visibleBottom = detailPanel.current.getBoundingClientRect().top - 8;
    if (visibleBottom <= visibleTop) return;

    const subject = selectedLot.current?.getBoundingClientRect() ?? viewport.getBoundingClientRect();
    const map = viewport.getBoundingClientRect();
    const top = Math.max(subject.top, map.top);
    const bottom = Math.min(subject.bottom, map.bottom);
    const height = Math.max(0, bottom - top);
    const available = visibleBottom - visibleTop;
    const offset = height > available
      ? (top + bottom - visibleTop - visibleBottom) / 2
      : top - Math.max(visibleTop, Math.min(top, visibleBottom - height));

    if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: 'instant' });
  }, [mode, selectedId, showMobileSheet]);

  useLayoutEffect(() => () => panoramaApproach.current?.cancel(), []);

  function cancelPanoramaApproach() {
    panoramaApproach.current?.cancel();
    panoramaApproach.current = null;
  }

  function setMapView(index, center, afterRender = false) {
    cancelPanoramaApproach();
    if (index === zoomIndex && !afterRender) {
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
    if (index > zoomIndex && showOverlay && selectedGeometry) {
      const x = (selectedGeometry.labelX - mapX) / mapWidth;
      const y = (selectedGeometry.labelY - mapY) / mapHeight;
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

  function locateItem(item, targetViewBox, afterRender = false) {
    const [x, y, width, height] = targetViewBox.trim().split(/[\s,]+/).map(Number);
    const bounds = getBounds(item.points);
    const fitLimit = Math.min(
      preferredLotZoom,
      lotViewportShare * width / bounds.width,
      lotViewportShare * height / bounds.height,
    );
    const target = Math.max(0, zoomLevels.findLastIndex((level) => level <= fitLimit));
    setMapView(target, [
      (bounds.x + bounds.width / 2 - x) / width,
      (bounds.y + bounds.height / 2 - y) / height,
    ], afterRender);
  }

  function selectLayer(nextLayer, nextMode = 'overlay') {
    cancelPanoramaApproach();
    if (nextLayer.id !== layerId) setSelectedId(null);
    setLayerId(nextLayer.id);
    setMode(nextMode);

    if ((mode === 'plan' || nextMode === 'plan') && (mode !== nextMode || layerId !== nextLayer.id)) {
      const nextPlan = nextMode === 'plan' ? nextLayer.plan : null;
      const nextItems = nextPlan?.items ?? nextLayer.items;
      const item = nextLayer.id === layerId && nextItems.find(({ id }) => id === selectedId);
      if (item) {
        locateItem(item, nextPlan?.viewBox ?? viewBox, true);
      } else {
        setMapView(0, [0.5, 0.5], true);
      }
    }
  }

  function selectItem(id) {
    cancelPanoramaApproach();
    if (mode === 'photo') setMode('overlay');
    setSelectedId(id);
  }

  function selectAndLocateItem(id, fromPanel = false) {
    selectItem(id);
    const item = mapItems.find((candidate) => candidate.id === id);
    if (layer.focusSelection) {
      locateItem(item, activeViewBox);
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

  function focusMobileDetails() {
    if (layer.mobileSheet && window.matchMedia(mobileLayout).matches) {
      detailPanel.current?.focus({ preventScroll: true });
    }
  }

  function closeMobileDetails() {
    const mapControl = selectedLot.current ?? mapViewport.current
      ?.closest('.mapa-interactivo__card')
      ?.querySelector('.mapa-interactivo__modes [aria-pressed="true"]');
    mapControl?.focus({ preventScroll: true });
    selectItem(null);
  }

  function clearSelection() {
    selectedChoice.current?.focus();
    selectItem(null);
  }

  function openPanorama(event) {
    if (panoramaApproach.current) return;

    const entry = {
      trigger: event.currentTarget,
      aerial: plan ? null : { image, crop: getAerialCrop(selected, 0.65), points: selected.points },
    };
    const content = mapContent.current;
    if (!entry.aerial || !content.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panorama.onOpen(entry);
      return;
    }

    const viewport = mapViewport.current;
    const frame = viewport.getBoundingClientRect();
    const art = content.ownerSVGElement.getBoundingClientRect();
    const sheetTop = showMobileSheet && window.matchMedia(mobileLayout).matches
      ? detailPanel.current.getBoundingClientRect().top
      : window.innerHeight;
    const headerHeight = parseFloat(getComputedStyle(viewport).scrollMarginTop) || 0;
    const left = Math.max(frame.left, 0);
    const right = Math.min(frame.left + viewport.clientWidth, window.innerWidth);
    const top = Math.max(frame.top, headerHeight);
    const bottom = Math.min(frame.top + viewport.clientHeight, sheetTop, window.innerHeight);

    if (left >= right || top >= bottom || !art.width || !art.height) {
      panorama.onOpen(entry);
      return;
    }

    const cameraX = selectedGeometry.labelX - mapX;
    const cameraY = selectedGeometry.labelY + cameraMarkerOffset - mapY;
    const toMapX = (x) => (x - art.left) * mapWidth / art.width;
    const toMapY = (y) => (y - art.top) * mapHeight / art.height;
    const x = getApproachOffset(
      cameraX, mapWidth, toMapX(frame.left), toMapX(frame.left + viewport.clientWidth), toMapX((left + right) / 2),
    );
    const y = getApproachOffset(
      cameraY, mapHeight, toMapY(frame.top), toMapY(frame.top + viewport.clientHeight), toMapY((top + bottom) / 2),
    );

    // Animate the artwork without changing the zoom or scroll position of the map.
    const transformOrigin = `${cameraX}px ${cameraY}px`;
    const animation = content.animate([
      { transformOrigin, transform: 'none' },
      { transformOrigin, transform: `translate(${x}px, ${y}px) scale(${panoramaApproachScale})` },
    ], { duration: 440, easing: 'cubic-bezier(.2, .65, .25, 1)', fill: 'forwards' });
    panoramaApproach.current = animation;
    animation.onfinish = () => {
      if (panoramaApproach.current === animation) {
        panorama.onOpen({ ...entry, restoreMap: cancelPanoramaApproach });
      }
    };
  }

  return (
    <section
      className="mapa-interactivo"
      aria-label={copy.explorer}
      data-dense={layer.items.length > 3 || undefined}
      onKeyDownCapture={(event) => {
        if (event.key === 'Escape' && panoramaApproach.current) {
          event.preventDefault();
          event.stopPropagation();
          cancelPanoramaApproach();
        }
      }}
    >
      <div className="mapa-interactivo__card">
        <div className="mapa-interactivo__bar">
          <div className="mapa-interactivo__modes" role="group" aria-label={copy.viewMode}>
            {layers.map((option) => (
              <Fragment key={option.id}>
                <button
                  type="button"
                  aria-pressed={mode === 'overlay' && layerId === option.id}
                  onClick={() => selectLayer(option)}
                >
                  {option.label}
                </button>
                {option.plan && (
                  <button
                    type="button"
                    aria-pressed={mode === 'plan' && layerId === option.id}
                    onClick={() => selectLayer(option, 'plan')}
                  >
                    {option.plan.label}
                  </button>
                )}
              </Fragment>
            ))}
            <button type="button" aria-pressed={!showOverlay} onClick={() => selectLayer(layer, 'photo')}>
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
          aria-label={plan?.label ?? copy.aerialView}
          tabIndex={isZoomed ? 0 : undefined}
          data-zoomed={isZoomed || undefined}
          style={{ aspectRatio: mapWidth / mapHeight }}
          onScroll={cancelPanoramaApproach}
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
            viewBox={activeViewBox}
            data-plan={Boolean(plan) || undefined}
            role={showOverlay ? 'group' : 'img'}
            aria-label={plan?.mapLabel ?? (showOverlay ? layer.mapLabel : copy.photoLabel)}
          >
            <g className="mapa-interactivo__content" ref={mapContent}>
              {plan ? plan.background : (
                <image
                  href={image.src}
                  width={image.width}
                  height={image.height}
                  preserveAspectRatio="none"
                />
              )}
              {showOverlay && mapItems.map((item) => (
                <g
                  className="mapa-interactivo__zone"
                  key={item.id}
                  ref={selectedId === item.id ? selectedLot : null}
                  role="button"
                  tabIndex={0}
                  aria-label={copy.selectItem(layer.itemName(item.id))}
                  aria-pressed={selectedId === item.id}
                  onClick={(event) => {
                    selectAndLocateItem(item.id);
                    if (!layer.mobileSheet && event.detail > 0 && window.matchMedia(mobileLayout).matches) {
                      detailPanel.current?.scrollIntoView({ block: 'start' });
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectAndLocateItem(item.id);
                      focusMobileDetails();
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
                  transform={`translate(${selectedGeometry.labelX} ${selectedGeometry.labelY + cameraMarkerOffset})`}
                  role="button"
                  tabIndex={0}
                  aria-label={panorama.openLabel}
                  aria-haspopup="dialog"
                  onClick={openPanorama}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openPanorama(event);
                    }
                  }}
                >
                  <rect x="-11" y="-10" width="22" height="22" rx="7" fill="transparent" />
                  <circle r="7.5" />
                  <FiCamera x={-5} y={-5} size={10} color="#fff" aria-hidden="true" />
                </g>
              )}
            </g>
          </svg>
        </div>

        <p className="mapa-interactivo__legend">{plan?.legend ?? layer.legend}</p>
      </div>

      <aside
        className="mapa-interactivo__card mapa-interactivo__panel"
        ref={detailPanel}
        tabIndex={-1}
        aria-labelledby={detailHeadingId}
        data-mobile-sheet={showMobileSheet || undefined}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && showMobileSheet && window.matchMedia(mobileLayout).matches) {
            event.preventDefault();
            closeMobileDetails();
          }
        }}
      >
        {showMobileSheet && (
          <button
            className="mapa-interactivo__sheet-close"
            type="button"
            aria-label={copy.closeDetails}
            onClick={closeMobileDetails}
          >
            <FiX size={22} aria-hidden="true" />
          </button>
        )}
        <div aria-live="polite" aria-atomic="true">
          <div className="mapa-interactivo__detail-heading">
            <h2 id={detailHeadingId}>{selected ? layer.itemName(selected.id) : layer.emptyTitle}</h2>
            <p>{selected ? layer.description(selected) : layer.emptyDescription}</p>
          </div>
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
            onClick={openPanorama}
          >
            <FiCamera size={17} aria-hidden="true" />
            {panorama.openLabel}
          </button>
        )}

        {selected && layer.aerialDetail && (
          <AerialDetail key={selected.id} image={image} item={selected} copy={layer.aerialDetail} />
        )}

        <div className="mapa-interactivo__choices" role="group" aria-label={layer.itemListLabel ?? layer.label}>
          {layer.items.map((item) => (
            <button
              key={item.id}
              ref={selectedId === item.id ? selectedChoice : null}
              type="button"
              aria-label={layer.itemName(item.id)}
              aria-pressed={selectedId === item.id}
              onClick={() => {
                selectAndLocateItem(item.id, true);
                focusMobileDetails();
              }}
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

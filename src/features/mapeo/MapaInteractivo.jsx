import { Fragment, useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { FiCamera, FiChevronDown, FiX } from 'react-icons/fi';
import { bindMapPinchZoom } from './mapPinchZoom';
import './MapaInteractivo.css';

const defaultZoomLevels = [1, 1.25, 1.5, 2, 2.5, 3];
const preferredLotZoom = 2;
const lotViewportShare = 0.68;
const cameraMarkerOffset = 19;
const panoramaApproachScale = 1.35;
const mobileLayout = '(max-width: 690px)';

function getVertices(points) {
  return points.trim().split(/\s+/).map((vertex) => vertex.split(',').map(Number));
}

function getBounds(points) {
  const vertices = getVertices(points);
  const xCoords = vertices.map(([x]) => x);
  const yCoords = vertices.map(([, y]) => y);
  const x = Math.min(...xCoords);
  const y = Math.min(...yCoords);
  return { x, y, width: Math.max(...xCoords) - x, height: Math.max(...yCoords) - y };
}

function getAerialCrop(item, paddingRatio, horizontalPaddingRatio = paddingRatio) {
  const bounds = getBounds(item.points);
  const size = Math.max(bounds.width, bounds.height);
  const paddingX = size * horizontalPaddingRatio;
  const paddingY = size * paddingRatio;
  return [
    bounds.x - paddingX,
    bounds.y - paddingY,
    bounds.width + paddingX * 2,
    bounds.height + paddingY * 2,
  ].join(' ');
}

function AerialDimensions({ item, labels }) {
  const arrowId = useId();
  const vertices = getVertices(item.points);
  const { frontEdge, rearEdge, frontLabel, depthLabel } = item.illustrativeDimensions;
  const [[frontX1, frontY1], [frontX2, frontY2]] = frontEdge.map((index) => vertices[index]);
  const [[rearX1, rearY1], [rearX2, rearY2]] = rearEdge.map((index) => vertices[index]);
  const frontLine = { x1: frontX1, y1: frontY1, x2: frontX2, y2: frontY2 };
  const depthLine = {
    x1: (frontX1 + frontX2) / 2,
    y1: (frontY1 + frontY2) / 2,
    x2: (rearX1 + rearX2) / 2,
    y2: (rearY1 + rearY2) / 2,
  };
  const arrow = `url(#${arrowId})`;

  return (
    <g className="mapa-interactivo__dimensions" aria-hidden="true">
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M1 1 L7 4 L1 7 Z" fill="#fff" stroke="#192f29" strokeWidth="1" />
        </marker>
      </defs>
      <line {...frontLine} className="mapa-interactivo__dimension-halo" />
      <line {...frontLine} className="mapa-interactivo__front-edge" />
      <line {...depthLine} className="mapa-interactivo__dimension-halo" />
      <line {...depthLine} className="mapa-interactivo__depth-arrow" markerStart={arrow} markerEnd={arrow} />
      <text x={frontLabel[0]} y={frontLabel[1]} className="mapa-interactivo__front-label">{labels.frontage}</text>
      <text x={depthLabel[0]} y={depthLabel[1]}>{labels.depth}</text>
    </g>
  );
}

function AerialDetail({ image, item, copy }) {
  const dimensions = item.illustrativeDimensions && copy.dimensionLabels?.(item);
  const crop = getAerialCrop(item, 0.22, dimensions ? 0.65 : 0.22);
  const imageLabel = dimensions
    ? `${copy.imageLabel}. ${dimensions.frontage}. ${dimensions.depth}.`
    : copy.imageLabel;

  return (
    <>
      <figure>
        <svg viewBox={crop} role="img" aria-label={imageLabel}>
          <image href={image.src} width={image.width} height={image.height} preserveAspectRatio="none" />
          <polygon points={item.points} />
          {dimensions && <AerialDimensions item={item} labels={dimensions} />}
        </svg>
        <figcaption>{copy.caption(item.zone)}</figcaption>
      </figure>
      <p>{dimensions?.reference ?? copy.reference}</p>
    </>
  );
}

function DetailList({ rows, className, summaryCards }) {
  if (!rows.length) return null;

  return (
    <dl className={`mapa-interactivo__details ${className}`} data-summary={summaryCards || undefined}>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function positionMap(viewport, x, y, offsetX = viewport.clientWidth / 2, offsetY = viewport.clientHeight / 2) {
  viewport.scrollLeft = viewport.scrollWidth * x - offsetX;
  viewport.scrollTop = viewport.scrollHeight * y - offsetY;
}

function getApproachOffset(anchor, size, frameStart, frameEnd, focus) {
  const min = frameEnd - anchor - (size - anchor) * panoramaApproachScale;
  const max = frameStart + anchor * (panoramaApproachScale - 1);
  return Math.max(min, Math.min(max, focus - anchor));
}

function getViewBox(layer, mode, photoViewBox) {
  if (mode === 'plan') return layer.plan?.viewBox ?? photoViewBox;
  if (mode === 'overlay') return layer.viewBox ?? photoViewBox;
  return photoViewBox;
}

export default function MapaInteractivo({ image, viewBox, layers, copy, zoomLevels = defaultZoomLevels, afterMap, headingLevel = 2 }) {
  const PanelHeading = headingLevel === 3 ? 'h3' : 'h2';
  const minZoom = zoomLevels[0];
  const maxZoom = zoomLevels.at(-1);
  const [layerId, setLayerId] = useState(layers[0].id);
  const [mode, setMode] = useState(layers[0].planOnly ? 'plan' : 'overlay');
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(minZoom);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const selectedChoice = useRef(null);
  const selectedLot = useRef(null);
  const detailPanel = useRef(null);
  const detailHeadingId = useId();
  const mobileDetailsId = useId();
  const mapViewport = useRef(null);
  const mapContent = useRef(null);
  const panoramaApproach = useRef(null);
  const nextPosition = useRef(null);
  const renderedZoom = useRef(minZoom);
  const dragStart = useRef(null);
  const layer = layers.find(({ id }) => id === layerId);
  const showOverlay = mode !== 'photo';
  const plan = mode === 'plan' ? layer.plan : null;
  const mapItems = plan?.items ?? layer.items;
  const activeViewBox = getViewBox(layer, mode, viewBox);
  const background = plan ? plan.background : mode === 'overlay' ? layer.background : null;
  const selected = layer.items.find(({ id }) => id === selectedId);
  const selectedGeometry = mapItems.find(({ id }) => id === selectedId);
  const showMobileSheet = Boolean(selected && layer.mobileSheet);
  const details = layer.details(selected);
  const lotAction = selected && layer.lotAction?.(selected);
  const aerialDetail = selected && layer.aerialDetail && (
    <AerialDetail image={image} item={selected} copy={layer.aerialDetail} />
  );
  const panorama = selected && layer.panorama?.lotId === selected.id ? layer.panorama : null;
  const [mapX, mapY, mapWidth, mapHeight] = activeViewBox.trim().split(/[\s,]+/).map(Number);
  const isZoomed = zoom > minZoom;

  const cancelPanoramaApproach = useCallback(() => {
    panoramaApproach.current?.cancel();
    panoramaApproach.current = null;
  }, []);

  const setMapView = useCallback((level, position, afterRender = false) => {
    cancelPanoramaApproach();
    if (level === renderedZoom.current && !afterRender) {
      nextPosition.current = null;
      positionMap(mapViewport.current, ...position);
    } else {
      nextPosition.current = position;
    }
    setZoom(level);
  }, [cancelPanoramaApproach]);

  useLayoutEffect(() => {
    renderedZoom.current = zoom;
    if (nextPosition.current) {
      positionMap(mapViewport.current, ...nextPosition.current);
      nextPosition.current = null;
    }
  }, [zoom, layerId, mode]);

  useLayoutEffect(() => bindMapPinchZoom(mapViewport.current, {
    getZoom: () => renderedZoom.current,
    minZoom,
    maxZoom,
    onZoom: setMapView,
  }), [minZoom, maxZoom, setMapView]);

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
  }, [mode, selectedId, showMobileSheet, mobileDetailsOpen]);

  useLayoutEffect(() => () => panoramaApproach.current?.cancel(), []);

  function changeZoom(level) {
    const viewport = mapViewport.current;
    const focusPoint = mode === 'photo' ? image?.focusPoint : plan ? null : layer.focusPoint;
    const focusZoom = focusPoint?.zoom ?? zoomLevels[1];
    let center = [
      (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth,
      (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight,
    ];
    if (focusPoint && zoom < focusZoom && level > zoom) {
      center = [(focusPoint.x - mapX) / mapWidth, (focusPoint.y - mapY) / mapHeight];
    }
    if (level > zoom && showOverlay && selectedGeometry) {
      const x = (selectedGeometry.labelX - mapX) / mapWidth;
      const y = (selectedGeometry.labelY - mapY) / mapHeight;
      const offsetX = x * viewport.scrollWidth - viewport.scrollLeft;
      const offsetY = y * viewport.scrollHeight - viewport.scrollTop;
      if (offsetX >= 0 && offsetX <= viewport.clientWidth && offsetY >= 0 && offsetY <= viewport.clientHeight) {
        center = [x, y];
      }
    }
    setMapView(level, center);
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

  function locateItem(item, targetViewBox, afterRender = false, focusZoom = preferredLotZoom) {
    const [x, y, width, height] = targetViewBox.trim().split(/[\s,]+/).map(Number);
    const bounds = getBounds(item.points);
    const fitLimit = Math.min(
      focusZoom,
      lotViewportShare * width / bounds.width,
      lotViewportShare * height / bounds.height,
    );
    const target = zoomLevels.findLast((level) => level <= fitLimit) ?? minZoom;
    setMapView(target, [
      (bounds.x + bounds.width / 2 - x) / width,
      (bounds.y + bounds.height / 2 - y) / height,
    ], afterRender);
  }

  function selectLayer(nextLayer, nextMode = 'overlay') {
    cancelPanoramaApproach();
    const nextViewBox = getViewBox(nextLayer, nextMode, viewBox);
    const differentFrame = activeViewBox !== nextViewBox;
    const showPhotoOnly = nextMode === 'photo' && (nextLayer.planOnly || differentFrame);
    const keepSelection = nextLayer.id === layerId && !showPhotoOnly;
    if (!keepSelection) {
      setSelectedId(null);
      setMobileDetailsOpen(false);
    }
    setLayerId(nextLayer.id);
    setMode(nextMode);

    const needsReframe = differentFrame || mode === 'plan' || nextMode === 'plan';
    if (needsReframe && (mode !== nextMode || layerId !== nextLayer.id)) {
      const nextPlan = nextMode === 'plan' ? nextLayer.plan : null;
      const nextItems = nextPlan?.items ?? nextLayer.items;
      const item = keepSelection && nextItems.find(({ id }) => id === selectedId);
      if (item) {
        locateItem(item, nextViewBox, true, nextMode === 'overlay' ? nextLayer.focusZoom : undefined);
      } else {
        setMapView(minZoom, [0.5, 0.5], true);
      }
    }
  }

  function selectItem(id) {
    cancelPanoramaApproach();
    if (mode === 'photo' && id) setMode(layer.planOnly ? 'plan' : 'overlay');
    if (id !== selectedId) setMobileDetailsOpen(false);
    setSelectedId(id);
  }

  function selectAndLocateItem(id, fromPanel = false) {
    selectItem(id);
    const targetMode = mode === 'photo' ? (layer.planOnly ? 'plan' : 'overlay') : mode;
    const targetItems = targetMode === 'plan' ? layer.plan.items ?? layer.items : layer.items;
    const item = targetItems.find((candidate) => candidate.id === id);
    if (layer.focusSelection) {
      locateItem(item, getViewBox(layer, targetMode, viewBox), targetMode !== mode,
        targetMode === 'overlay' ? layer.focusZoom : undefined);
    } else if (fromPanel && isZoomed) {
      setMapView(zoom, [
        (item.labelX - mapX) / mapWidth,
        (item.labelY - mapY) / mapHeight,
      ]);
    }
  }

  function showOverview() {
    if (mode === 'photo' && (layer.planOnly || layer.viewBox)) {
      selectLayer(layer, layer.planOnly ? 'plan' : 'overlay');
      return;
    }
    selectItem(null);
    setMapView(minZoom, [0.5, 0.5]);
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
                {!option.planOnly && (
                  <button
                    type="button"
                    aria-pressed={mode === 'overlay' && layerId === option.id}
                    onClick={() => selectLayer(option)}
                  >
                    {option.label}
                  </button>
                )}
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
            {image && (
              <button type="button" aria-pressed={!showOverlay} onClick={() => selectLayer(layer, 'photo')}>
                {copy.photoOnly}
              </button>
            )}
          </div>
          <div className="mapa-interactivo__zoom" role="group" aria-label={copy.zoomControls}>
            <button
              type="button"
              aria-label={copy.zoomOut}
              disabled={!isZoomed}
              onClick={() => changeZoom(zoomLevels.findLast((level) => level < zoom) ?? minZoom)}
            >
              −
            </button>
            <output aria-label={copy.zoomLevel}>{Math.round(zoom * 100)}%</output>
            <button
              type="button"
              aria-label={copy.zoomIn}
              disabled={zoom >= maxZoom}
              onClick={() => changeZoom(zoomLevels.find((level) => level > zoom) ?? maxZoom)}
            >
              +
            </button>
            {layer.overviewLabel ? (
              <button className="mapa-interactivo__zoom-reset" type="button" onClick={showOverview}>
                {layer.overviewLabel}
              </button>
            ) : (
              <button className="mapa-interactivo__zoom-reset" type="button" disabled={!isZoomed} onClick={() => changeZoom(minZoom)}>
                {copy.resetZoom}
              </button>
            )}
          </div>
        </div>

        <div
          className="mapa-interactivo__viewport"
          ref={mapViewport}
          role="region"
          aria-label={plan?.label ?? (mode === 'photo' ? copy.photoOnly : copy.aerialView)}
          tabIndex={isZoomed ? 0 : undefined}
          data-mode={mode}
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
            style={{ width: `${zoom * 100}%`, '--map-zoom': zoom }}
            viewBox={activeViewBox}
            data-plan={Boolean(plan) || undefined}
            data-zoom={zoom}
            role={showOverlay ? 'group' : 'img'}
            aria-label={plan?.mapLabel ?? (showOverlay ? layer.mapLabel : copy.photoLabel)}
          >
            <g className="mapa-interactivo__content" ref={mapContent}>
              {background ?? (!plan && image && (
                <>
                  <image
                    href={image.src}
                    width={image.width}
                    height={image.height}
                    preserveAspectRatio="none"
                  />
                  {mode === 'photo' && image.annotation}
                </>
              ))}
              {showOverlay && mapItems.map((item) => (
                <g
                  className="mapa-interactivo__zone"
                  key={item.id}
                  ref={selectedId === item.id ? selectedLot : null}
                  role="button"
                  tabIndex={layer.selectChoices && selectedId !== item.id ? -1 : 0}
                  aria-label={copy.selectItem(layer.itemName(item.id))}
                  aria-description={item.listPrice === null ? copy.pricePending : undefined}
                  aria-pressed={selectedId === item.id}
                  data-price-pending={item.listPrice === null || undefined}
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

        <p className="mapa-interactivo__legend">
          {plan?.legend ?? (showOverlay ? layer.legend : copy.photoLegend ?? layer.legend)}
        </p>
      </div>

      {afterMap}

      <aside
        className="mapa-interactivo__card mapa-interactivo__panel"
        ref={detailPanel}
        tabIndex={-1}
        aria-labelledby={detailHeadingId}
        data-mobile-sheet={showMobileSheet || undefined}
        data-sheet-expanded={showMobileSheet && mobileDetailsOpen || undefined}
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
            <PanelHeading id={detailHeadingId}>{selected ? layer.itemName(selected.id) : layer.emptyTitle}</PanelHeading>
            <p>{selected ? layer.description(selected) : layer.emptyDescription}</p>
          </div>
          <DetailList rows={details} className="mapa-interactivo__full-details" summaryCards={layer.summaryCards} />
          {showMobileSheet && (
            <p className="mapa-interactivo__sheet-summary">
              {details.slice(0, 2).map(([label, value]) => `${label}: ${value}`).join(' · ')}
            </p>
          )}
        </div>

        {(showMobileSheet || panorama || lotAction) && (
          <div className="mapa-interactivo__sheet-actions">
            {showMobileSheet && (
              <button
                className="mapa-interactivo__sheet-toggle"
                type="button"
                aria-expanded={mobileDetailsOpen}
                aria-controls={mobileDetailsId}
                onClick={() => {
                  cancelPanoramaApproach();
                  setMobileDetailsOpen((open) => !open);
                }}
              >
                {mobileDetailsOpen ? copy.collapseDetails : copy.expandDetails}
                <FiChevronDown size={16} aria-hidden="true" />
              </button>
            )}
            {panorama && (
              <button
                className="mapa-interactivo__media-button"
                type="button"
                aria-haspopup="dialog"
                onClick={openPanorama}
              >
                <FiCamera size={17} aria-hidden="true" />
                <span className={showMobileSheet ? 'mapa-interactivo__media-label-desktop' : undefined}>
                  {panorama.openLabel}
                </span>
                {showMobileSheet && (
                  <span className="mapa-interactivo__media-label-mobile">
                    {panorama.mobileOpenLabel ?? panorama.openLabel}
                  </span>
                )}
              </button>
            )}
            {lotAction}
          </div>
        )}

        {showMobileSheet && (
          <div
            className="mapa-interactivo__sheet-extra"
            key={`mobile-${selected.id}`}
            id={mobileDetailsId}
            role="region"
            aria-label={copy.lotDetails}
            tabIndex={0}
          >
            <DetailList rows={details.slice(2)} className="mapa-interactivo__sheet-dimensions" />
            {aerialDetail && (
              <div className="mapa-interactivo__extra">{aerialDetail}</div>
            )}
          </div>
        )}

        {aerialDetail && (
          <details className="mapa-interactivo__extra mapa-interactivo__desktop-extra" key={selected.id}>
            <summary>{layer.aerialDetail.title}</summary>
            {aerialDetail}
          </details>
        )}

        {layer.selectChoices ? (
          <label className="mapa-interactivo__choices mapa-interactivo__choices--select">
            {layer.itemListLabel}
            <select
              ref={selectedChoice}
              value={selectedId ?? ''}
              onChange={(event) => {
                if (!event.target.value) {
                  showOverview();
                  return;
                }
                selectAndLocateItem(event.target.value, true);
                focusMobileDetails();
              }}
            >
              <option value="">{layer.emptyTitle}</option>
              {layer.items.map(({ id }) => <option key={id} value={id}>{layer.itemName(id)}</option>)}
            </select>
          </label>
        ) : (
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
        )}

        {selected && (
          <button className="mapa-interactivo__reset" type="button" onClick={clearSelection}>
            {copy.clearSelection}
          </button>
        )}
        {copy.note && <p className="mapa-interactivo__note">{copy.note}</p>}
      </aside>
    </section>
  );
}

import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuMaximize2, LuMinus, LuPlus, LuRotateCcw, LuX } from 'react-icons/lu';
import { useIdioma } from '../../context/IdiomaContext';
import { bindMapPinchZoom } from '../mapeo/mapPinchZoom';
import { stage1Catalogue as catalogue } from './catalogoEtapa1';
import './PlanoLotesInteractivo.css';

const zoomLevels = [1, 1.5, 2, 3, 4, 6, 8];
const minZoom = zoomLevels[0];
const maxZoom = zoomLevels.at(-1);
const preferredLotZoom = 3;
const lotViewportShare = 0.62;

const sitePlan = catalogue.plan;
const [planX, planY, planWidth, planHeight] = sitePlan.viewBox.split(' ').map(Number);
const planHeightWithLabels = planHeight + 90;
const planViewBox = `${planX} ${planY} ${planWidth} ${planHeightWithLabels}`;
const sectorLabels = [
  { id: 1, x: 1426 },
  { id: 2, x: 941 },
  { id: 3, x: 482 },
];

const mapLots = catalogue.lots;

const lotsById = new Map(mapLots.map((lot) => [lot.id, lot]));

const texts = {
  es: {
    locale: 'es-CO',
    title: 'Plano de lotes',
    subtitle: `Etapa 1 · ${mapLots.length} lotes según plano`,
    mapLabel: 'Plano interactivo de lotes de la Etapa 1 de Valle Sereno',
    viewportLabel: 'Plano interactivo de lotes',
    zoomControls: 'Controles de zoom del plano',
    zoomOut: 'Alejar plano',
    zoomIn: 'Acercar plano',
    zoomLevel: 'Zoom del plano',
    overview: 'Ver todos',
    expand: 'Ampliar',
    expandAria: 'Ampliar plano interactivo de lotes',
    blocks: 'Manzanas',
    roads: 'Bordes de vía',
    greenAreas: 'Zonas verdes',
    greenArea: (number) => `Zona verde ${number}`,
    sector: (number) => `Sector ${number}`,
    pending: 'Por confirmar',
    lotSelector: 'Número de lote',
    selectPlaceholder: 'Elegir lote...',
    emptyPrompt: 'Toca un lote en el plano o elige su número para ver área y medidas.',
    lotName: (id) => `Lote ${id}`,
    lotLocation: ({ sector, manzana }) => `Sector ${sector} · Manzana ${manzana}`,
    selectLot: (id) => `Seleccionar lote ${id}`,
    clearSelection: 'Quitar selección',
    simulateLot: 'Simular este lote',
    fields: {
      availability: 'Disponibilidad',
      area: 'Área',
      measures: 'Medidas',
    },
    availability: {
      available: 'Disponible',
      reserved: 'Reservado',
      sold: 'Vendido',
    },
    note: 'Plano de referencia · Consulta la disponibilidad actual con un asesor.',
  },
  en: {
    locale: 'en-US',
    title: 'Lot plan',
    subtitle: `Stage 1 · ${mapLots.length} lots per plan`,
    mapLabel: 'Valle Sereno Stage 1 interactive lot plan',
    viewportLabel: 'Interactive lot plan',
    zoomControls: 'Plan zoom controls',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    zoomLevel: 'Plan zoom',
    overview: 'View all',
    expand: 'Enlarge',
    expandAria: 'Enlarge interactive lot plan',
    blocks: 'Blocks',
    roads: 'Road edges',
    greenAreas: 'Green areas',
    greenArea: (number) => `Green area ${number}`,
    sector: (number) => `Sector ${number}`,
    pending: 'To be confirmed',
    lotSelector: 'Lot number',
    selectPlaceholder: 'Choose a lot...',
    emptyPrompt: 'Select a lot on the plan or choose its number to view area and dimensions.',
    lotName: (id) => `Lot ${id}`,
    lotLocation: ({ sector, manzana }) => `Sector ${sector} · Block ${manzana}`,
    selectLot: (id) => `Select lot ${id}`,
    clearSelection: 'Clear selection',
    simulateLot: 'Simulate this lot',
    fields: {
      availability: 'Availability',
      area: 'Area',
      measures: 'Dimensions',
    },
    availability: {
      available: 'Available',
      reserved: 'Reserved',
      sold: 'Sold',
    },
    note: 'Reference plan · Ask an advisor about current availability.',
  },
};

function getBounds(points) {
  const vertices = points.trim().split(/\s+/).map((vertex) => vertex.split(',').map(Number));
  const xCoords = vertices.map(([x]) => x);
  const yCoords = vertices.map(([, y]) => y);
  const x = Math.min(...xCoords);
  const y = Math.min(...yCoords);
  return { x, y, width: Math.max(...xCoords) - x, height: Math.max(...yCoords) - y };
}

function positionMap(viewport, x, y, offsetX = viewport.clientWidth / 2, offsetY = viewport.clientHeight / 2) {
  viewport.scrollLeft = viewport.scrollWidth * x - offsetX;
  viewport.scrollTop = viewport.scrollHeight * y - offsetY;
}

function getLotView(lot) {
  const bounds = getBounds(lot.points);
  const fitLimit = Math.min(
    preferredLotZoom,
    lotViewportShare * planWidth / bounds.width,
    lotViewportShare * planHeightWithLabels / bounds.height,
  );
  const level = zoomLevels.findLast((candidate) => candidate <= fitLimit) ?? minZoom;
  return {
    level,
    position: [
      (bounds.x + bounds.width / 2 - planX) / planWidth,
      (bounds.y + bounds.height / 2 - planY) / planHeightWithLabels,
    ],
  };
}

function PlanBackground({ copy }) {
  return (
    <g className="vs-plan-widget__background" aria-hidden="true">
      <rect x={planX} y={planY} width={planWidth} height={planHeightWithLabels} fill="#f7f5ee" />
      <path className="vs-plan-widget__road" d={sitePlan.roadEdges.join(' ')} />
      {Object.entries(sitePlan.greenAreas).map(([id, d]) => (
        <path key={id} className="vs-plan-widget__green" d={d} />
      ))}
      {Object.entries(sitePlan.blocks).map(([id, d]) => (
        <path key={id} className="vs-plan-widget__block" d={d} />
      ))}
      <text className="vs-plan-widget__green-label" x="308" y="551">
        {copy.greenArea(1)}
      </text>
      <text className="vs-plan-widget__green-label" x="1366" y="202">
        {copy.greenArea(2)}
      </text>
      {sectorLabels.map(({ id, x }) => (
        <text key={id} className="vs-plan-widget__sector" x={x} y="990">
          {copy.sector(id)}
        </text>
      ))}
    </g>
  );
}

export default function PlanoLotesInteractivo({
  selectedId = null,
  onSelectId,
  calculatorPath = '/valle-sereno/calculadora',
  onExpand,
  expandButtonRef,
  expanded = false,
}) {
  const { idioma } = useIdioma();
  const copy = texts[idioma] || texts.es;
  const selectId = useId();
  const viewportRef = useRef(null);
  const renderedZoom = useRef(minZoom);
  const nextPosition = useRef(null);
  const dragStart = useRef(null);
  const didPan = useRef(false);
  const initialFocusDone = useRef(false);
  const [zoom, setZoom] = useState(minZoom);

  const selected = selectedId ? lotsById.get(selectedId) ?? null : null;
  const isZoomed = zoom > minZoom;

  const setMapView = useCallback((level, position) => {
    if (level === renderedZoom.current && viewportRef.current) {
      nextPosition.current = null;
      positionMap(viewportRef.current, ...position);
    } else {
      nextPosition.current = position;
    }
    setZoom(level);
  }, []);

  useLayoutEffect(() => {
    renderedZoom.current = zoom;
    if (nextPosition.current && viewportRef.current) {
      positionMap(viewportRef.current, ...nextPosition.current);
      nextPosition.current = null;
    }
  }, [zoom]);

  useLayoutEffect(() => {
    if (initialFocusDone.current) return;
    initialFocusDone.current = true;
    if (expanded && selectedId) {
      const lot = lotsById.get(selectedId);
      if (lot) {
        const view = getLotView(lot);
        setMapView(view.level, view.position);
      }
    }
  }, [expanded, selectedId, setMapView]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    return bindMapPinchZoom(viewport, {
      getZoom: () => renderedZoom.current,
      minZoom,
      maxZoom,
      onZoom: setMapView,
    });
  }, [setMapView]);

  function changeZoom(level) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let center = [
      (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth,
      (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight,
    ];
    if (level > zoom && selected) {
      const x = (selected.labelX - planX) / planWidth;
      const y = (selected.labelY - planY) / planHeightWithLabels;
      const offsetX = x * viewport.scrollWidth - viewport.scrollLeft;
      const offsetY = y * viewport.scrollHeight - viewport.scrollTop;
      if (offsetX >= 0 && offsetX <= viewport.clientWidth && offsetY >= 0 && offsetY <= viewport.clientHeight) {
        center = [x, y];
      }
    }
    setMapView(level, center);
  }

  function locateLot(id) {
    const lot = lotsById.get(id);
    if (!lot) return;
    onSelectId?.(id);
    const view = getLotView(lot);
    setMapView(view.level, view.position);
  }

  function handleReset() {
    onSelectId?.(null);
    setMapView(minZoom, [0.5, 0.5]);
  }

  function handleClearSelection() {
    onSelectId?.(null);
  }

  function startPan(event) {
    didPan.current = false;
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
      didPan.current = true;
      viewport.setPointerCapture(event.pointerId);
    }
    viewport.scrollLeft = start.scrollLeft - x;
    viewport.scrollTop = start.scrollTop - y;
  }

  function endPan() {
    dragStart.current = null;
  }

  const number = new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 2 });

  return (
    <div className={expanded ? 'vs-plan-widget vs-plan-widget--expanded' : 'vs-plan-widget'}>
      <div className="vs-plan-widget__toolbar">
        <div className="vs-plan-widget__heading">
          <strong>{copy.title}</strong>
          <span>{copy.subtitle}</span>
        </div>

        <div className="vs-plan-widget__controls" role="group" aria-label={copy.zoomControls}>
          <button
            type="button"
            className="vs-plan-widget__icon-btn"
            aria-label={copy.zoomOut}
            disabled={!isZoomed}
            onClick={() => changeZoom(zoomLevels.findLast((level) => level < zoom) ?? minZoom)}
          >
            <LuMinus aria-hidden="true" />
          </button>
          <output className="vs-plan-widget__output" aria-label={copy.zoomLevel}>
            {Math.round(zoom * 100)}%
          </output>
          <button
            type="button"
            className="vs-plan-widget__icon-btn"
            aria-label={copy.zoomIn}
            disabled={zoom >= maxZoom}
            onClick={() => changeZoom(zoomLevels.find((level) => level > zoom) ?? maxZoom)}
          >
            <LuPlus aria-hidden="true" />
          </button>
          <button
            type="button"
            className="vs-plan-widget__text-btn"
            disabled={!isZoomed && !selected}
            onClick={handleReset}
          >
            <LuRotateCcw aria-hidden="true" />
            <span>{copy.overview}</span>
          </button>
          {onExpand && (
            <button
              ref={expandButtonRef}
              type="button"
              className="vs-plan-widget__text-btn vs-plan-widget__expand-btn"
              aria-label={copy.expandAria}
              aria-haspopup="dialog"
              onClick={onExpand}
            >
              <LuMaximize2 aria-hidden="true" />
              <span>{copy.expand}</span>
            </button>
          )}
        </div>
      </div>

      <div className="vs-plan-widget__frame">
        <div
          ref={viewportRef}
          className="vs-plan-widget__viewport"
          role="region"
          aria-label={copy.viewportLabel}
          tabIndex={isZoomed ? 0 : undefined}
          data-zoomed={isZoomed || undefined}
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
            className="vs-plan-widget__svg"
            viewBox={planViewBox}
            style={{ width: `${zoom * 100}%` }}
            role="group"
            aria-label={copy.mapLabel}
          >
            <PlanBackground copy={copy} />
            {mapLots.map((lot) => {
              const pressed = selectedId === lot.id;
              return (
                <g
                  key={lot.id}
                  className="vs-plan-widget__zone"
                  role="button"
                  tabIndex={pressed ? 0 : -1}
                  aria-label={copy.selectLot(lot.id)}
                  aria-pressed={pressed}
                  onClick={() => {
                    if (didPan.current) {
                      didPan.current = false;
                      return;
                    }
                    locateLot(lot.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      locateLot(lot.id);
                    }
                  }}
                >
                  <polygon points={lot.points} />
                  <text x={lot.labelX} y={lot.labelY} aria-hidden="true">
                    {lot.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="vs-plan-widget__inspector">
        <div className="vs-plan-widget__picker">
          <label htmlFor={selectId}>{copy.lotSelector}</label>
          <select
            id={selectId}
            value={selectedId ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              if (!value) {
                handleReset();
                return;
              }
              locateLot(value);
            }}
          >
            <option value="">{copy.selectPlaceholder}</option>
            {mapLots.map(({ id }) => (
              <option key={id} value={id}>
                {copy.lotName(id)}
              </option>
            ))}
          </select>
        </div>

        <div className="vs-plan-widget__details" aria-live="polite" aria-atomic="true">
          {selected ? (
            <>
              <div className="vs-plan-widget__lot-header">
                <div>
                  <strong>{copy.lotName(selected.id)}</strong>
                  <span className="vs-plan-widget__lot-meta">
                    {copy.lotLocation(selected)}
                  </span>
                </div>
                <span className="vs-plan-widget__badge">
                  {copy.availability[selected.availability] ?? copy.pending}
                </span>
                <button
                  type="button"
                  className="vs-plan-widget__clear"
                  aria-label={copy.clearSelection}
                  onClick={handleClearSelection}
                >
                  <LuX aria-hidden="true" />
                </button>
              </div>

              <div className="vs-plan-widget__metrics">
                <dl className="vs-plan-widget__stats">
                  <div>
                    <dt>{copy.fields.area}</dt>
                    <dd>{`${number.format(selected.areaM2)} m²`}</dd>
                  </div>
                  <div>
                    <dt>{copy.fields.measures}</dt>
                    <dd>{`${number.format(selected.frontage)} × ${number.format(selected.depth)} m`}</dd>
                  </div>
                </dl>

                {calculatorPath && (
                  <Link
                    to={`${calculatorPath}?lote=${selected.id}`}
                    className="vs-plan-widget__calc-link"
                  >
                    <span>{copy.simulateLot}</span>
                    <LuArrowRight aria-hidden="true" />
                  </Link>
                )}
              </div>
            </>
          ) : (
            <p className="vs-plan-widget__empty">{copy.emptyPrompt}</p>
          )}
        </div>
      </div>

      <div className="vs-plan-widget__legend">
        <span data-symbol="block">{copy.blocks}</span>
        <span data-symbol="road">{copy.roads}</span>
        <span data-symbol="green">{copy.greenAreas}</span>
      </div>
      <p className="vs-plan-widget__note">{copy.note}</p>
    </div>
  );
}

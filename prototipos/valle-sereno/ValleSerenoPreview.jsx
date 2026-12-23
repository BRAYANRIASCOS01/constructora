import { useEffect, useRef } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useIdioma } from '../../src/context/IdiomaContext';
import MapaInteractivo from '../../src/features/mapeo/MapaInteractivo';
import { getStage1ListPrice, stage1Catalogue as catalogue } from '../../src/features/valle-sereno/catalogoEtapa1';
import ValleSerenoTerrain from './ValleSerenoTerrain';
import photo from './foto-aerea.jpg';
import './preview.css';

const zoomLevels = [1, 1.5, 2, 3, 4, 6, 8, 12, 16];
const aerialImage = { src: photo, width: 1152, height: 1536, focusPoint: { x: 804, y: 529 } };
const photoViewBox = `0 0 ${aerialImage.width} ${aerialImage.height}`;
const terrainViewBox = '0 -810 5580 2320';
// Stage perimeter transferred from the annotated project aerial to foto-aerea.jpg.
const aerialStageBoundary = '786.67,436.60 902.20,464.88 871.00,623.23 694.06,564.12';
const mapLots = catalogue.lots.map((lot) => ({
  ...lot,
  listPrice: getStage1ListPrice(lot.id),
}));

const sitePlan = catalogue.plan;
const [planX, planY, planWidth, planHeight] = sitePlan.viewBox.split(' ').map(Number);
const stageFocusPoint = { x: planX + planWidth / 2, y: planY + planHeight / 2, zoom: 2 };
const planHeightWithLabels = planHeight + 90;
const planViewBox = `${planX} ${planY} ${planWidth} ${planHeightWithLabels}`;
const sectorLabels = [{ id: 1, x: 1426 }, { id: 2, x: 941 }, { id: 3, x: 482 }];

const texts = {
  es: {
    locale: 'es-CO',
    pageTitle: 'Valle Sereno | Mapa de la Etapa 1',
    embeddedTitle: 'Mapa interactivo de Valle Sereno',
    calculator: 'Calculadora de financiación',
    calculatorDescription: 'Simula la cuota inicial y las mensualidades de tu lote de la Etapa 1 hasta 8 años.',
    openCalculator: 'Abrir calculadora',
    explorer: 'Explorador del terreno',
    language: 'Idioma',
    stage: 'Etapa 1',
    aerialView: 'Vista cenital',
    photoOnly: 'Foto aérea',
    photoLabel: 'Fotografía aérea de Valle Sereno con la ubicación aproximada de la Etapa 1',
    photoLegend: 'El contorno señala la ubicación aproximada de la Etapa 1.',
    zoomControls: 'Controles de zoom del mapa',
    zoomLevel: 'Zoom del mapa',
    zoomIn: 'Acercar mapa',
    zoomOut: 'Alejar mapa',
    viewMode: 'Modo de visualización',
    property: 'Terreno del proyecto',
    selectItem: (name) => `Seleccionar ${name}`,
    clearSelection: 'Quitar selección',
    closeDetails: 'Cerrar ficha del lote',
    expandDetails: 'Ver más detalles',
    collapseDetails: 'Ocultar detalles',
    lotDetails: 'Detalles del lote',
    pending: 'Por confirmar',
    pricePending: 'Precio por confirmar',
    lotFields: {
      availability: 'Disponibilidad',
      price: 'Precio de lista',
      area: 'Área',
      frontage: 'Frente',
      depth: 'Fondo',
    },
    availability: { available: 'Disponible', reserved: 'Reservado', sold: 'Vendido' },
    lots: {
      label: 'Vista cenital',
      mapLabel: 'Vista cenital ilustrada de Valle Sereno con los lotes de la Etapa 1',
      legend: `${catalogue.lots.length} lotes según el plano de ventas. El entorno es ilustrativo.`,
      itemListLabel: 'Número de lote',
      plan: {
        label: 'Plano de lotes',
        mapLabel: 'Plano de la Etapa 1 de Valle Sereno',
        lotCount: `${catalogue.lots.length} lotes`,
        blocks: 'Manzanas',
        roads: 'Bordes de vía',
        greenAreas: 'Zonas verdes',
        greenArea: (number) => `Zona verde ${number}`,
      },
      emptyTitle: 'Selecciona un lote',
      emptyDescription: 'Toca un lote en el plano o elige su número para ver la ficha.',
      itemName: (id) => `Lote ${id}`,
      description: ({ sector, manzana }) => `Sector ${sector} · Manzana ${manzana}`,
      overviewLabel: 'Ver todos los lotes',
    },
  },
  en: {
    locale: 'en-US',
    pageTitle: 'Valle Sereno | Stage 1 map',
    embeddedTitle: 'Valle Sereno interactive map',
    calculator: 'Financing calculator',
    calculatorDescription: 'Simulate your Stage 1 lot down payment and monthly installments for up to 8 years.',
    openCalculator: 'Open calculator',
    explorer: 'Land explorer',
    language: 'Language',
    stage: 'Stage 1',
    aerialView: 'Top-down view',
    photoOnly: 'Aerial photo',
    photoLabel: 'Aerial photograph of Valle Sereno showing the approximate location of Stage 1',
    photoLegend: 'The outline marks the approximate location of Stage 1.',
    zoomControls: 'Map zoom controls',
    zoomLevel: 'Map zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    viewMode: 'View mode',
    property: 'Project site',
    selectItem: (name) => `Select ${name}`,
    clearSelection: 'Clear selection',
    closeDetails: 'Close lot details',
    expandDetails: 'View more details',
    collapseDetails: 'Hide details',
    lotDetails: 'Lot details',
    pending: 'To be confirmed',
    pricePending: 'Price to be confirmed',
    lotFields: {
      availability: 'Availability',
      price: 'List price',
      area: 'Area',
      frontage: 'Frontage',
      depth: 'Depth',
    },
    availability: { available: 'Available', reserved: 'Reserved', sold: 'Sold' },
    lots: {
      label: 'Top-down view',
      mapLabel: 'Illustrated top-down view of Valle Sereno with the Stage 1 lots',
      legend: `${catalogue.lots.length} lots from the sales plan. The surroundings are illustrated.`,
      itemListLabel: 'Lot number',
      plan: {
        label: 'Lot plan',
        mapLabel: 'Valle Sereno Stage 1 site plan',
        lotCount: `${catalogue.lots.length} lots`,
        blocks: 'Blocks',
        roads: 'Road edges',
        greenAreas: 'Green areas',
        greenArea: (number) => `Green area ${number}`,
      },
      emptyTitle: 'Select a lot',
      emptyDescription: 'Select a lot on the plan or choose its number to see its details.',
      itemName: (id) => `Lot ${id}`,
      description: ({ sector, manzana }) => `Sector ${sector} · Block ${manzana}`,
      overviewLabel: 'View all lots',
    },
  },
};

function AerialStageAnnotation({ label }) {
  return (
    <g className="valle-sereno-aerial-stage" aria-hidden="true">
      <polygon points={aerialStageBoundary} />
      <text x={aerialImage.focusPoint.x} y={aerialImage.focusPoint.y}>{label}</text>
    </g>
  );
}

function PlanBackground({ copy }) {
  return (
    <g className="valle-sereno-plan" aria-hidden="true">
      <rect x={planX} y={planY} width={planWidth} height={planHeightWithLabels} fill="#f7f5ee" />
      <path className="valle-sereno-plan__road" d={sitePlan.roadEdges.join(' ')} />
      {Object.entries(sitePlan.greenAreas).map(([id, d]) => (
        <path key={id} className="valle-sereno-plan__green" d={d} />
      ))}
      {Object.entries(sitePlan.blocks).map(([id, d]) => (
        <path key={id} className="valle-sereno-plan__block" d={d} />
      ))}
      <text className="valle-sereno-plan__green-label" x="308" y="551">
        {copy.greenArea(1)}
      </text>
      <text className="valle-sereno-plan__green-label" x="1366" y="202">
        {copy.greenArea(2)}
      </text>
      {sectorLabels.map(({ id, x }) => (
        <text key={id} className="valle-sereno-plan__sector" x={x} y="990">
          Sector {id}
        </text>
      ))}
    </g>
  );
}

function getLayers(copy, embedded) {
  const plan = copy.lots.plan;
  const number = new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 2 });
  const money = new Intl.NumberFormat(copy.locale, {
    style: 'currency',
    currency: catalogue.currency,
    currencyDisplay: 'code',
    maximumFractionDigits: 0,
  });

  return [{
    ...copy.lots,
    id: 'lots',
    items: mapLots,
    legend: (
      <span className="valle-sereno-map__legend">
        <span>{copy.lots.legend}</span>
        <span data-symbol="pending-price">{copy.pricePending}</span>
      </span>
    ),
    viewBox: terrainViewBox,
    background: <ValleSerenoTerrain copy={copy} />,
    focusPoint: stageFocusPoint,
    focusZoom: 12,
    plan: {
      ...plan,
      viewBox: planViewBox,
      background: <PlanBackground copy={plan} />,
      legend: (
        <span className="valle-sereno-map__legend">
          <span>{plan.lotCount}</span>
          <span data-symbol="block">{plan.blocks}</span>
          <span data-symbol="road">{plan.roads}</span>
          <span data-symbol="green">{plan.greenAreas}</span>
          <span data-symbol="pending-price">{copy.pricePending}</span>
        </span>
      ),
    },
    selectChoices: true,
    focusSelection: true,
    mobileSheet: true,
    summaryCards: true,
    lotAction: embedded ? (lot) => (
      <Link className="mapeo-preview__lot-calculator" to={`/valle-sereno/calculadora?lote=${lot.id}`}>
        {copy.openCalculator}
        <FiArrowRight aria-hidden="true" />
      </Link>
    ) : undefined,
    details: (lot) => {
      if (!lot) return [];

      const fields = copy.lotFields;
      const price = lot.listPrice === null ? copy.pending : money.format(lot.listPrice);

      return [
        [fields.availability, copy.availability[lot.availability] ?? copy.pending],
        [fields.price, price],
        [fields.area, `${number.format(lot.areaM2)} m²`],
        [fields.frontage, `${number.format(lot.frontage)} m`],
        [fields.depth, `${number.format(lot.depth)} m`],
      ];
    },
  }];
}

export default function ValleSerenoPreview({ embedded = false }) {
  const { idioma, setIdioma } = useIdioma();
  const copy = texts[idioma];
  const image = { ...aerialImage, annotation: <AerialStageAnnotation label={copy.stage} /> };
  const mapSection = useRef(null);
  const Container = embedded ? 'section' : 'main';

  useEffect(() => {
    if (!embedded) {
      document.documentElement.lang = idioma;
      document.title = copy.pageTitle;
    }
  }, [idioma, copy.pageTitle, embedded]);

  useEffect(() => {
    if (embedded && window.location.hash === '#mapa-interactivo') {
      mapSection.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [embedded]);

  return (
    <Container
      ref={mapSection}
      className={embedded ? 'mapeo-preview mapeo-preview--embedded' : 'mapeo-preview'}
      id={embedded ? 'mapa-interactivo' : undefined}
      aria-labelledby={embedded ? 'mapa-interactivo-titulo' : undefined}
    >
      <header className="mapeo-preview__header">
        {embedded ? (
          <h2 id="mapa-interactivo-titulo">{copy.embeddedTitle}</h2>
        ) : (
          <div>
            <p className="mapeo-preview__context">Casas &amp; Lotes · {copy.explorer}</p>
            <h1>Valle Sereno</h1>
            <p>Jamundí, Valle del Cauca</p>
          </div>
        )}
        <div className="mapeo-preview__options">
          <span>{copy.stage}</span>
          {!embedded && (
            <div className="mapeo-preview__language" role="group" aria-label={copy.language}>
              <button type="button" lang="es" aria-pressed={idioma === 'es'} onClick={() => setIdioma('es')}>
                Español
              </button>
              <button type="button" lang="en" aria-pressed={idioma === 'en'} onClick={() => setIdioma('en')}>
                English
              </button>
            </div>
          )}
        </div>
      </header>

      <MapaInteractivo
        image={image}
        viewBox={photoViewBox}
        layers={getLayers(copy, embedded)}
        copy={copy}
        zoomLevels={zoomLevels}
        afterMap={embedded && (
          <section className="mapeo-preview__calculator" aria-labelledby="valle-sereno-calculadora-titulo">
            <div>
              <h3 id="valle-sereno-calculadora-titulo">{copy.calculator}</h3>
              <p>{copy.calculatorDescription}</p>
            </div>
            <Link className="mapeo-preview__calculator-link" to="/valle-sereno/calculadora">
              {copy.openCalculator}
              <FiArrowRight aria-hidden="true" />
            </Link>
          </section>
        )}
      />
    </Container>
  );
}

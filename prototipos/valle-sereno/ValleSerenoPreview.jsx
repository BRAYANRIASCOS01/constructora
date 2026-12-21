import { useEffect, useRef } from 'react';
import { useIdioma } from '../../src/context/IdiomaContext';
import catalogue from '../../src/features/mapeo/data/valle-sereno-etapa-1.json';
import MapaInteractivo from '../../src/features/mapeo/MapaInteractivo';
import photo from './foto-aerea.jpg';
import './preview.css';

const aerialViewBox = '0 150 600 600';
const image = { src: photo, width: 600, height: 800 };

const vertices = catalogue.lots.flatMap(({ points }) => (
  points.split(' ').map((point) => point.split(',').map(Number))
));
const xCoordinates = vertices.map(([x]) => x);
const yCoordinates = vertices.map(([, y]) => y);
const planPadding = 32;
const planX = Math.min(...xCoordinates) - planPadding;
const planY = Math.min(...yCoordinates) - planPadding;
const planWidth = Math.max(...xCoordinates) + planPadding - planX;
const planHeight = Math.max(...yCoordinates) + planPadding - planY;
const planViewBox = [planX, planY, planWidth, planHeight].join(' ');

const texts = {
  es: {
    locale: 'es-CO',
    pageTitle: 'Valle Sereno | Mapa de la Etapa 1',
    embeddedTitle: 'Mapa interactivo de Valle Sereno',
    explorer: 'Explorador del terreno',
    language: 'Idioma',
    stage: 'Etapa 1',
    aerialView: 'Vista aérea',
    zoomControls: 'Controles de zoom del mapa',
    zoomLevel: 'Zoom del mapa',
    zoomIn: 'Acercar mapa',
    zoomOut: 'Alejar mapa',
    viewMode: 'Modo de visualización',
    photoOnly: 'Foto aérea',
    photoLabel: 'Fotografía aérea de Valle Sereno',
    photoLegend: 'La alineación de la foto con el plano está pendiente.',
    selectItem: (name) => `Seleccionar ${name}`,
    clearSelection: 'Quitar selección',
    closeDetails: 'Cerrar ficha del lote',
    expandDetails: 'Ver más detalles',
    collapseDetails: 'Ocultar detalles',
    lotDetails: 'Detalles del lote',
    pending: 'Por confirmar',
    lotFields: {
      availability: 'Disponibilidad',
      price: 'Precio de lista',
      area: 'Área',
      frontage: 'Frente',
      depth: 'Fondo',
      type: 'Tipo',
    },
    availability: { available: 'Disponible', reserved: 'Reservado', sold: 'Vendido' },
    lots: {
      itemListLabel: 'Número de lote',
      plan: {
        label: 'Plano de lotes',
        mapLabel: 'Plano de la Etapa 1 de Valle Sereno',
        legend: `${catalogue.lots.length} lotes de la Etapa 1 según el plano de ventas.`,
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
    explorer: 'Land explorer',
    language: 'Language',
    stage: 'Stage 1',
    aerialView: 'Aerial view',
    zoomControls: 'Map zoom controls',
    zoomLevel: 'Map zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    viewMode: 'View mode',
    photoOnly: 'Aerial photo',
    photoLabel: 'Aerial photograph of Valle Sereno',
    photoLegend: 'Alignment of the photo with the site plan is pending.',
    selectItem: (name) => `Select ${name}`,
    clearSelection: 'Clear selection',
    closeDetails: 'Close lot details',
    expandDetails: 'View more details',
    collapseDetails: 'Hide details',
    lotDetails: 'Lot details',
    pending: 'To be confirmed',
    lotFields: {
      availability: 'Availability',
      price: 'List price',
      area: 'Area',
      frontage: 'Frontage',
      depth: 'Depth',
      type: 'Type',
    },
    availability: { available: 'Available', reserved: 'Reserved', sold: 'Sold' },
    lotTypes: {
      Medianero: 'Interior lot',
      'Medianero especial': 'Special interior lot',
      Esquinero: 'Corner lot',
      'Esquinero especial': 'Special corner lot',
      'Esquinero parqueo': 'Corner lot with parking',
    },
    lots: {
      itemListLabel: 'Lot number',
      plan: {
        label: 'Lot plan',
        mapLabel: 'Valle Sereno Stage 1 site plan',
        legend: `${catalogue.lots.length} Stage 1 lots from the sales plan.`,
      },
      emptyTitle: 'Select a lot',
      emptyDescription: 'Select a lot on the plan or choose its number to see its details.',
      itemName: (id) => `Lot ${id}`,
      description: ({ sector, manzana }) => `Sector ${sector} · Block ${manzana}`,
      overviewLabel: 'View all lots',
    },
  },
};

function getLayers(copy) {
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
    items: catalogue.lots,
    planOnly: true,
    plan: {
      ...copy.lots.plan,
      viewBox: planViewBox,
      background: <rect x={planX} y={planY} width={planWidth} height={planHeight} fill="#f5f2e9" />,
    },
    selectChoices: true,
    focusSelection: true,
    mobileSheet: true,
    summaryCards: true,
    details: (lot) => {
      if (!lot) return [];

      const fields = copy.lotFields;
      const price = lot.price?.status === 'listed' && Number.isFinite(lot.price.amount)
        ? money.format(lot.price.amount)
        : copy.pending;

      return [
        [fields.availability, copy.availability[lot.availability] ?? copy.pending],
        [fields.price, price],
        [fields.area, `${number.format(lot.areaM2)} m²`],
        [fields.frontage, `${number.format(lot.frontage)} m`],
        [fields.depth, `${number.format(lot.depth)} m`],
        [fields.type, copy.lotTypes?.[lot.type] ?? lot.type],
      ];
    },
  }];
}

export default function ValleSerenoPreview({ embedded = false }) {
  const { idioma, setIdioma } = useIdioma();
  const copy = texts[idioma];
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

      <MapaInteractivo image={image} viewBox={aerialViewBox} layers={getLayers(copy)} copy={copy} />
    </Container>
  );
}

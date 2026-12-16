import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../../src/context/IdiomaContext';
import MapaInteractivo from '../../src/features/mapeo/MapaInteractivo';
import photo from './foto-aerea.jpg';
import { lotesDeEjemplo } from './lotesDeEjemplo';
import PanoramaDePrueba from './PanoramaDePrueba';
import './preview.css';

// Coordenadas del SVG del prototipo V0.1 de Dot en el encuadre original.
const viewBox = '0 150 600 600';
const image = { src: photo, width: 600, height: 800 };
const panoramaLotId = '09';
const panoramaMinimap = {
  image,
  viewBox: '60 180 520 520',
  lots: lotesDeEjemplo,
  lotId: panoramaLotId,
};
const zones = [
  { id: 'A', points: '147,570 265,411 426,463 390,643 337,676', labelX: 299, labelY: 540 },
  { id: 'B', points: '265,411 340,310 448,343 426,463', labelX: 364, labelY: 383 },
  { id: 'C', points: '340,310 413,209 469,217 448,343', labelX: 418, labelY: 282 },
];

const planViewBox = '0 0 600 600';
const planRows = { C: 96, B: 244, A: 392 };
const lotsOnPlan = lotesDeEjemplo.map(({ id, zone }, index) => {
  const x = 160 + (index % 2) * 164;
  const y = planRows[zone] + (Math.floor(index / 2) % 2) * 60;
  return {
    id,
    points: `${x},${y} ${x + 164},${y} ${x + 164},${y + 60} ${x},${y + 60}`,
    labelX: x + 82,
    labelY: y + 30,
  };
});

const texts = {
  es: {
    pageTitle: 'Valle Sereno | Mapa preliminar',
    embeddedTitle: 'Mapa interactivo de Valle Sereno',
    explorer: 'Explorador del terreno',
    language: 'Idioma',
    status: 'Vista preliminar',
    aerialView: 'Vista aérea',
    zoomControls: 'Controles de zoom del mapa',
    zoomLevel: 'Zoom del mapa',
    zoomIn: 'Acercar mapa',
    zoomOut: 'Alejar mapa',
    resetZoom: 'Restablecer',
    viewMode: 'Modo de visualización',
    photoOnly: 'Solo foto',
    photoLabel: 'Fotografía aérea de Valle Sereno',
    selectItem: (name) => `Seleccionar ${name}`,
    clearSelection: 'Quitar selección',
    closeDetails: 'Cerrar ficha del lote',
    expandDetails: 'Ver más detalles',
    collapseDetails: 'Ocultar detalles',
    lotDetails: 'Detalles del lote',
    note: 'La distribución definitiva requiere el plano oficial de lotización.',
    panorama: {
      openLabel: 'Ver panorama 360° de prueba',
      mobileOpenLabel: 'Ver 360°',
      title: 'Panorama 360° · Lote 09',
      notice: 'Fotos de otros lugares para probar el visor.',
      close: 'Cerrar panorama',
      viewpoints: 'Vistas de prueba',
      loading: 'Cargando panorama…',
      minimapLabel: (name) => `Ubicación ilustrativa de ${name} en Valle Sereno`,
      controls: 'Arrastra o usa las flechas del teclado para mirar alrededor.',
      fallback: 'El visor interactivo no está disponible. Aquí puedes ver la foto panorámica.',
      scenes: { interior: 'Interior', trail: 'Sendero', entrance: 'Acceso' },
    },
    lots: {
      label: 'Foto aérea',
      itemListLabel: 'Lotes ficticios',
      plan: {
        label: 'Plano de prueba',
        mapLabel: 'Plano esquemático de Valle Sereno con doce lotes ficticios',
        legend: 'Plano esquemático de prueba. Los linderos y la vía son ilustrativos.',
        access: 'Acceso ilustrativo',
        zone: 'Zona',
      },
      mapLabel: 'Fotografía aérea de Valle Sereno con doce lotes ficticios',
      legend: 'Los contornos de los lotes, las medidas y la disponibilidad son ficticios.',
      emptyTitle: 'Selecciona un lote',
      emptyDescription: 'Selecciona un lote para abrir su ficha. El lote 09 incluye un panorama 360° de prueba.',
      itemName: (id) => `Lote ${id}`,
      description: () => 'Datos simulados',
      overviewLabel: 'Ver todos los lotes',
      details: ({ frontage, depth, status }) => [
        ['Área', `${frontage * depth} m²`],
        ['Disponibilidad', { available: 'Disponible', reserved: 'Reservado', sold: 'Vendido' }[status]],
        ['Frente', `${frontage} m`],
        ['Fondo', `${depth} m`],
      ],
      aerialDetail: {
        title: 'Más detalles',
        imageLabel: 'Recorte de la fotografía aérea con el contorno ilustrativo',
        caption: (zone) => `Vista aérea · Zona de prueba ${zone}`,
        reference: 'Identificación oficial pendiente de confirmación.',
        dimensionLabels: ({ frontage, depth }) => ({
          frontage: `Frente · ${frontage} m`,
          depth: `Fondo · ${depth} m`,
          reference: 'Orientación y medidas ilustrativas, pendientes de confirmar con el plano oficial.',
        }),
      },
    },
    zones: {
      label: 'Zonas de prueba',
      mapLabel: 'Fotografía aérea de Valle Sereno con tres zonas de prueba',
      legend: 'Los contornos son ilustrativos. Los linderos, sectores oficiales y lotes están por verificar.',
      emptyTitle: 'Selecciona una zona',
      emptyDescription: 'Selecciona un área resaltada en la foto o usa los botones para abrir su ficha.',
      itemName: (id) => `Zona ${id}`,
      description: () => 'Esta zona permite probar la selección y la ficha del mapa.',
      details: () => [
        ['Identificación oficial', 'Pendiente'],
        ['Área y medidas', 'Sin plano'],
        ['Disponibilidad', 'Sin confirmar'],
      ],
    },
  },
  en: {
    pageTitle: 'Valle Sereno | Preliminary map',
    embeddedTitle: 'Valle Sereno interactive map',
    explorer: 'Land explorer',
    language: 'Language',
    status: 'Preliminary view',
    aerialView: 'Aerial view',
    zoomControls: 'Map zoom controls',
    zoomLevel: 'Map zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetZoom: 'Reset',
    viewMode: 'View mode',
    photoOnly: 'Photo only',
    photoLabel: 'Aerial photograph of Valle Sereno',
    selectItem: (name) => `Select ${name}`,
    clearSelection: 'Clear selection',
    closeDetails: 'Close lot details',
    expandDetails: 'View more details',
    collapseDetails: 'Hide details',
    lotDetails: 'Lot details',
    note: 'The final layout requires the official subdivision plan.',
    panorama: {
      openLabel: 'Open sample 360° panorama',
      mobileOpenLabel: 'View 360°',
      title: '360° panorama · Lot 09',
      notice: 'Photos from other locations for testing the viewer.',
      close: 'Close panorama',
      viewpoints: 'Sample viewpoints',
      loading: 'Loading panorama…',
      minimapLabel: (name) => `Illustrative location of ${name} in Valle Sereno`,
      controls: 'Drag or use the arrow keys to look around.',
      fallback: 'The interactive viewer is unavailable. You can still see the panoramic photo here.',
      scenes: { interior: 'Inside', trail: 'Trail', entrance: 'Entrance' },
    },
    lots: {
      label: 'Aerial photo',
      itemListLabel: 'Sample lots',
      plan: {
        label: 'Sample plan',
        mapLabel: 'Schematic plan of Valle Sereno with twelve fictional lots',
        legend: 'Illustrative plan for testing. The boundaries and road are simulated.',
        access: 'Illustrative access',
        zone: 'Zone',
      },
      mapLabel: 'Aerial photograph of Valle Sereno with twelve fictional lots',
      legend: 'The lot outlines, dimensions, and availability are fictional.',
      emptyTitle: 'Select a lot',
      emptyDescription: 'Select a lot to view its details. Lot 09 includes a sample 360° panorama.',
      itemName: (id) => `Lot ${id}`,
      description: () => 'Simulated data',
      overviewLabel: 'View all lots',
      details: ({ frontage, depth, status }) => [
        ['Area', `${frontage * depth} m²`],
        ['Availability', { available: 'Available', reserved: 'Reserved', sold: 'Sold' }[status]],
        ['Frontage', `${frontage} m`],
        ['Depth', `${depth} m`],
      ],
      aerialDetail: {
        title: 'More details',
        imageLabel: 'Aerial photo crop with the illustrative outline',
        caption: (zone) => `Aerial view · Test zone ${zone}`,
        reference: 'Official lot identification is pending confirmation.',
        dimensionLabels: ({ frontage, depth }) => ({
          frontage: `Frontage · ${frontage} m`,
          depth: `Depth · ${depth} m`,
          reference: 'Illustrative orientation and measurements, pending confirmation against the official plan.',
        }),
      },
    },
    zones: {
      label: 'Test zones',
      mapLabel: 'Aerial photograph of Valle Sereno with three test zones',
      legend: 'The outlines are illustrative. Boundaries, official sectors, and lots are pending verification.',
      emptyTitle: 'Select a zone',
      emptyDescription: 'Select a highlighted area in the photo or use the buttons to open its details.',
      itemName: (id) => `Zone ${id}`,
      description: () => 'Use this zone to test selection and the map details.',
      details: () => [
        ['Official reference', 'Pending'],
        ['Area and dimensions', 'Plan pending'],
        ['Availability', 'Unconfirmed'],
      ],
    },
  },
};

export default function ValleSerenoPreview({ embedded = false }) {
  const { idioma, setIdioma } = useIdioma();
  const copy = texts[idioma];
  const [panoramaEntry, setPanoramaEntry] = useState(null);
  const mapSection = useRef(null);
  const Container = embedded ? 'section' : 'main';
  const layers = [
    {
      ...copy.lots,
      id: 'lots',
      items: lotesDeEjemplo,
      plan: {
        ...copy.lots.plan,
        viewBox: planViewBox,
        items: lotsOnPlan,
        background: (
          <g className="valle-sereno-plan" aria-hidden="true">
            <rect width="600" height="600" fill="#f5f2e9" />
            <rect x="146" y="80" width="356" height="448" rx="10" className="valle-sereno-plan__boundary" />
            <path d="M109 74 V522 Q109 554 141 554 H488" className="valle-sereno-plan__road" />
            <path d="M109 74 V522 Q109 554 141 554 H488" className="valle-sereno-plan__road-line" />
            <text x="112" y="298" transform="rotate(-90 112 298)">{copy.lots.plan.access}</text>
            {Object.entries(planRows).map(([zone, y]) => (
              <text key={zone} x="170" y={y - 6}>{copy.lots.plan.zone} {zone}</text>
            ))}
          </g>
        ),
      },
      shortChoices: true,
      focusSelection: true,
      mobileSheet: true,
      summaryCards: true,
      panorama: {
        lotId: panoramaLotId,
        openLabel: copy.panorama.openLabel,
        mobileOpenLabel: copy.panorama.mobileOpenLabel,
        onOpen: setPanoramaEntry,
      },
      details: (lot) => lot ? copy.lots.details(lot) : [],
    },
    { ...copy.zones, id: 'zones', items: zones },
  ];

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
          <span>{copy.status}</span>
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

      <MapaInteractivo image={image} viewBox={viewBox} layers={layers} copy={copy} />
      {panoramaEntry && (
        <PanoramaDePrueba
          copy={copy.panorama}
          entry={panoramaEntry}
          minimap={{ ...panoramaMinimap, caption: copy.lots.itemName(panoramaLotId) }}
          onDismiss={() => {
            panoramaEntry.restoreMap?.();
            setPanoramaEntry(null);
          }}
        />
      )}
    </Container>
  );
}

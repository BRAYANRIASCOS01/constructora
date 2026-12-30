import { useEffect } from 'react';
import { useIdioma } from '../../src/context/IdiomaContext';
import MapaValleSereno from '../../src/features/valle-sereno/MapaValleSereno';
import './preview.css';

const texts = {
  es: {
    title: 'Valle Sereno | Mapa de la Etapa 1',
    explorer: 'Explorador del terreno',
    stage: 'Etapa 1',
    language: 'Idioma',
  },
  en: {
    title: 'Valle Sereno | Stage 1 map',
    explorer: 'Land explorer',
    stage: 'Stage 1',
    language: 'Language',
  },
};

export default function ValleSerenoDemo() {
  const { idioma, setIdioma } = useIdioma();
  const copy = texts[idioma];

  useEffect(() => {
    document.documentElement.lang = idioma;
    document.title = copy.title;
  }, [idioma, copy.title]);

  return (
    <main className="mapeo-preview">
      <header className="mapeo-preview__header">
        <div>
          <p className="mapeo-preview__context">Casas &amp; Lotes · {copy.explorer}</p>
          <h1>Valle Sereno</h1>
          <p>Jamundí, Valle del Cauca</p>
        </div>
        <div className="mapeo-preview__options">
          <span>{copy.stage}</span>
          <div className="mapeo-preview__language" role="group" aria-label={copy.language}>
            <button type="button" lang="es" aria-pressed={idioma === 'es'} onClick={() => setIdioma('es')}>
              Español
            </button>
            <button type="button" lang="en" aria-pressed={idioma === 'en'} onClick={() => setIdioma('en')}>
              English
            </button>
          </div>
        </div>
      </header>
      <MapaValleSereno />
    </main>
  );
}

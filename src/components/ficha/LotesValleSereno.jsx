import { lazy, Suspense } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import PlanoFicha from './PlanoFicha';

const calculatorPath = '/valle-sereno/calculadora';
const MapaValleSereno = import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT
  ? lazy(() => import('../../features/valle-sereno/MapaValleSereno'))
  : null;

export default function LotesValleSereno({ data, content, ui, consult }) {
  const plan = (
    <PlanoFicha data={data} content={content} ui={ui} consult={consult}>
      <Link className="ficha-button" to={calculatorPath}>
        {content.calculatorLabel} <FiArrowUpRight aria-hidden="true" />
      </Link>
    </PlanoFicha>
  );

  return MapaValleSereno ? (
    <Suspense fallback={plan}>
      <MapaValleSereno id="mapa-interactivo" calculatorPath={calculatorPath} headingLevel={3} />
    </Suspense>
  ) : plan;
}

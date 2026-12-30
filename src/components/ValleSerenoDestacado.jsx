import { lazy, Suspense, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuCalculator, LuMap, LuX } from 'react-icons/lu';
import { useIdioma } from '../context/IdiomaContext';
import valleLogo from '../assets/proyectos-en-marcha/valle-sereno-logo.png';
import '../styles/ValleSerenoDestacado.css';

const mapEnabled = Boolean(import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT);
const PlanoLotesInteractivo = lazy(() => import('../features/valle-sereno/PlanoLotesInteractivo'));

function PlanSkeleton() {
  return <div className="vs-featured__plan-skeleton" aria-busy="true" />;
}

function PlanDialog({ copy, selectedId, onSelectId, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="vs-featured-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="vs-featured-dialog__header">
        <h3 id={titleId}>{copy.modalTitle}</h3>
        <button
          type="button"
          className="vs-featured-dialog__close"
          aria-label={copy.modalClose}
          onClick={() => dialogRef.current?.close()}
        >
          <LuX aria-hidden="true" />
        </button>
      </div>
      <p className="vs-featured-dialog__desc">{copy.modalDescription}</p>
      <Suspense fallback={<PlanSkeleton />}>
        <PlanoLotesInteractivo
          selectedId={selectedId}
          onSelectId={onSelectId}
          expanded
        />
      </Suspense>
      <Link
        to="/valle-sereno#lotes"
        className="vs-featured-dialog__action"
        onClick={() => dialogRef.current?.close()}
      >
        <span>{mapEnabled ? copy.modalMapAction : copy.exploreLots}</span>
        <LuArrowRight aria-hidden="true" />
      </Link>
    </dialog>
  );
}

export default function ValleSerenoDestacado() {
  const { t } = useIdioma();
  const copy = t.valle_sereno_destacado;
  const headingId = useId();
  const triggerRef = useRef(null);
  const [selectedLotId, setSelectedLotId] = useState(null);
  const [planOpen, setPlanOpen] = useState(false);

  function handleClose() {
    setPlanOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <section id="valle-destacado" className="vs-featured" aria-labelledby={headingId}>
      <article className="vs-featured__card">
        <div className="vs-featured__copy">
          <div className="vs-featured__project-label">
            <img
              src={valleLogo}
              alt={copy.logoAlt}
              width="480"
              height="221"
              loading="lazy"
              decoding="async"
            />
            <span>{copy.projectMeta}</span>
          </div>

          <h2 id={headingId}>{copy.title}</h2>
          <p className="vs-featured__description">{copy.description}</p>

          <dl className="vs-featured__figures">
            <div>
              <dt>{copy.lotAreaLabel}</dt>
              <dd>{copy.lotAreaValue}</dd>
            </div>
            <div>
              <dt>{copy.financingLabel}</dt>
              <dd>{copy.financingValue}</dd>
            </div>
          </dl>

          <div className="vs-featured__actions">
            <Link to="/valle-sereno#lotes" className="vs-featured__btn vs-featured__btn--primary">
              <LuMap aria-hidden="true" />
              <span>{copy.exploreLots}</span>
              <LuArrowRight aria-hidden="true" />
            </Link>
            <Link to="/valle-sereno/calculadora" className="vs-featured__btn vs-featured__btn--secondary">
              <LuCalculator aria-hidden="true" />
              <span>{copy.simulateFinancing}</span>
              <LuArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="vs-featured__plan">
          <Suspense fallback={<PlanSkeleton />}>
            <PlanoLotesInteractivo
              selectedId={selectedLotId}
              onSelectId={setSelectedLotId}
              onExpand={() => setPlanOpen(true)}
              expandButtonRef={triggerRef}
            />
          </Suspense>
        </div>
      </article>

      {planOpen && (
        <PlanDialog
          copy={copy}
          selectedId={selectedLotId}
          onSelectId={setSelectedLotId}
          onClose={handleClose}
        />
      )}
    </section>
  );
}

import { useId, useLayoutEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

export default function VisorFicha({ title, closeLabel, onClose, onKeyDown, children, className = '', headerContent, closeOnBackdrop = true }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      className={['ficha-viewer', className].filter(Boolean).join(' ')}
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="ficha-viewer__bar">
        <h3 id={titleId}>{title}</h3>
        {headerContent}
        <button
          className="ficha-icon-button"
          type="button"
          aria-label={closeLabel}
          onClick={() => dialogRef.current.close()}
        >
          <FiX aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

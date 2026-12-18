import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { LuCheck, LuChevronDown, LuX } from 'react-icons/lu';

export default function CatalogDropdown({
  label, options, value, open, onOpen, onClose, onSelect, clearLabel, onClear, icon: Icon, disabled = false, sort = false,
}) {
  const id = useId();
  const fieldRef = useRef(null);
  const triggerRef = useRef(null);
  const selected = options.find(option => option.value === value);
  const active = !sort && Boolean(value);

  useLayoutEffect(() => {
    if (open) fieldRef.current.querySelector('[data-selected="true"]')?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!fieldRef.current?.contains(event.target)) onClose();
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open, onClose]);

  function closeAndFocus() {
    onClose();
    triggerRef.current?.focus({ preventScroll: true });
  }

  function navigateOptions(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      closeAndFocus();
      return;
    }
    if (!open || !event.target.matches('.catalog-choice')) return;
    const choices = Array.from(fieldRef.current.querySelectorAll('.catalog-choice'));
    const current = choices.indexOf(event.target);
    const offset = { ArrowDown: 1, ArrowUp: -1 };
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1
      : (current + offset[event.key] + choices.length) % choices.length;
    if (!Number.isNaN(next)) {
      event.preventDefault();
      choices[next]?.focus({ preventScroll: true });
    }
  }

  return (
    <div
      ref={fieldRef}
      className={sort ? 'catalog-sort' : 'catalog-field'}
      data-open={open}
      data-active={active}
      onKeyDown={navigateOptions}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
    >
      <span className="catalog-label" id={id + '-label'}>{label}</span>
      <div className="catalog-control">
        <button
          ref={triggerRef}
          className="catalog-trigger"
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-controls={id + '-menu'}
          aria-labelledby={id + '-label ' + id + '-value'}
          onClick={() => open ? onClose() : onOpen()}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              if (!open) onOpen();
              else fieldRef.current.querySelector('[data-selected="true"]')?.focus({ preventScroll: true });
            }
          }}
        >
          {Icon && <Icon aria-hidden="true" className="catalog-symbol" />}
          <span className="catalog-value" id={id + '-value'}>{selected?.label}</span>
          <LuChevronDown className="catalog-chevron" aria-hidden="true" />
        </button>

        {active && (
          <button
            type="button"
            className="catalog-clear-one"
            aria-label={clearLabel}
            onClick={() => {
              closeAndFocus();
              onClear();
            }}
          >
            <LuX aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="catalog-dropdown" role="group" id={id + '-menu'} aria-labelledby={id + '-label'} inert={!open}>
        <svg className="catalog-fringe" viewBox="0 0 400 4" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 2Q200 -2 400 2Q200 6 0 2Z" fill="currentColor" />
        </svg>
        {options.map(option => (
          <button
            type="button"
            className="catalog-choice"
            key={option.value}
            data-selected={option.value === value}
            aria-pressed={option.value === value}
            onClick={() => {
              closeAndFocus();
              onSelect(option.value);
            }}
          >
            <span>{option.label}</span>
            <LuCheck aria-hidden="true" className="catalog-check" />
          </button>
        ))}
      </div>
    </div>
  );
}

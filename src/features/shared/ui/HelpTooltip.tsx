import { useEffect, useId, useRef, useState } from 'react';
import './helpTooltip.css';

export interface HelpTooltipProps {
  readonly term: string;
  readonly explanation: string;
}

export function HelpTooltip({ term, explanation }: HelpTooltipProps): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  const testSlug = term
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return (
    <span ref={rootRef} className="ug-help-tooltip">
      <button
        ref={triggerRef}
        type="button"
        className="ug-help-tooltip__trigger"
        aria-label={`Ayuda: ${term}`}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        data-testid={`help-trigger-${testSlug}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen((current) => !current);
        }}
      >
        ?
      </button>
      {open && (
        <span
          id={popoverId}
          role="tooltip"
          className="ug-help-tooltip__popover"
          data-testid={`help-popover-${testSlug}`}
        >
          <strong>{term}</strong>
          <span>{explanation}</span>
        </span>
      )}
    </span>
  );
}

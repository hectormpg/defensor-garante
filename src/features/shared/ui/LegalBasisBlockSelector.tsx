import type { LegalBasisBlock } from '../domain/legalBasisBlocks';
import './legalBasisBlockSelector.css';

export interface LegalBasisBlockSelectorProps {
  readonly heading: string;
  readonly blocks: readonly LegalBasisBlock[];
  readonly selectedIds: readonly string[];
  readonly motivationValue: string;
  readonly locked: boolean;
  readonly testIdPrefix: string;
  readonly previewLabel: string;
  readonly onToggleBlock: (blockId: string) => void;
  readonly onMotivationChange: (nextMotivation: string) => void;
}

export function LegalBasisBlockSelector({
  heading,
  blocks,
  selectedIds,
  motivationValue,
  locked,
  testIdPrefix,
  previewLabel,
  onToggleBlock,
  onMotivationChange,
}: LegalBasisBlockSelectorProps): React.JSX.Element {
  const selectedSet = new Set(selectedIds);

  return (
    <div className="ug-legal-blocks" data-testid={`${testIdPrefix}-legal-blocks`}>
      <div className="ug-legal-blocks__top">
        <h4>{heading}</h4>
        <span className="ug-legal-blocks__count" data-testid={`${testIdPrefix}-legal-blocks-count`}>
          {selectedIds.length} {selectedIds.length === 1 ? 'bloque seleccionado' : 'bloques seleccionados'}
        </span>
      </div>
      <p className="ug-legal-blocks__hint">
        Selecciona los artículos y criterios aplicables para ensamblar la fundamentación jurídica; evita incluir criterios improcedentes.
      </p>

      <div className="ug-legal-blocks__list" role="group" aria-label={heading}>
        {blocks.map((block) => {
          const isSelected = selectedSet.has(block.id);
          return (
            <button
              key={block.id}
              type="button"
              className={`ug-legal-block-card${isSelected ? ' is-selected' : ''}`}
              data-testid={`${testIdPrefix}-block-${block.id}`}
              aria-pressed={isSelected}
              disabled={locked}
              onClick={() => onToggleBlock(block.id)}
            >
              <span className="ug-legal-block-card__row">
                <span className="ug-legal-block-card__cite">{block.citation}</span>
                <span className="ug-legal-block-card__check" aria-hidden="true">
                  {isSelected ? '✓ Integrado' : '+ Agregar'}
                </span>
              </span>
              <strong>{block.title}</strong>
              <small>{block.summary}</small>
            </button>
          );
        })}
      </div>

      <details className="ug-legal-preview" data-testid={`${testIdPrefix}-motivation-preview`}>
        <summary>
          {previewLabel} ({motivationValue.trim().length} caracteres)
        </summary>
        <label className="ug-legal-preview__field">
          <span>Texto ensamblado editable</span>
          <textarea
            rows={4}
            disabled={locked}
            value={motivationValue}
            data-testid={`${testIdPrefix}-motivation-textarea`}
            onChange={(event) => onMotivationChange(event.currentTarget.value)}
          />
        </label>
      </details>
    </div>
  );
}

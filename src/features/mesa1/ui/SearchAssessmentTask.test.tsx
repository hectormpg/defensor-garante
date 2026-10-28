import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { SearchAssessmentTask, type SearchAssessmentTaskProps } from './SearchAssessmentTask';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const variant = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'SERVICIOS_BUSQUEDA_INSUFICIENTE_V1')!;
const draft: SearchAssessmentTaskProps['draft'] = { assessment: '', missingSteps: '', requestedAction: '' };
function props(overrides: Partial<SearchAssessmentTaskProps> = {}): SearchAssessmentTaskProps {
  return { variant, mode: 'EVALUATION', draft, locked: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z', ...overrides };
}

describe('SearchAssessmentTask', () => {
  it('lets the learner challenge a no-results statement when the case evidence shows gaps', () => {
    const tree = SearchAssessmentTask(props());
    const text = elements(tree).map(({ props: itemProps }) => String((itemProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).toContain('no encontró');
    expect(text).toContain('Solicitar búsqueda adicional');
    const options = elements(tree).filter(({ type }) => type === 'option').map(({ props: optionProps }) => (optionProps as { value?: string }).value);
    expect(options).toContain('INSUFFICIENT');
  });

  it('submits a typed assessment and requested next action', () => {
    const onSubmitDecision = vi.fn();
    const tree = SearchAssessmentTask(props({
      onSubmitDecision,
      draft: { assessment: 'INSUFFICIENT', missingSteps: 'Revisar los otros sistemas y el segundo periodo.', requestedAction: 'REQUEST_ADDITIONAL_SEARCH' },
    }));
    const form = elements(tree).find(({ type }) => type === 'form');
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).toHaveBeenCalledOnce();
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ decisionPointId: 'mesa1-search-assessment', selectedValue: { assessment: 'INSUFFICIENT', requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } });
  });
});

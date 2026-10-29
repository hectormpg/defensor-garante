import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { SearchAssessmentTask, type SearchAssessmentTaskProps } from './SearchAssessmentTask';
function elements(node: ReactNode): React.ReactElement[] { if (Array.isArray(node)) return node.flatMap(elements); if (!isValidElement(node)) return []; const element = node as React.ReactElement<{ children?: ReactNode }>; return [element, ...elements(element.props.children)]; }
const variant = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'SERVICIOS_BUSQUEDA_INSUFICIENTE_V1')!;
const draft: SearchAssessmentTaskProps['draft'] = { assessment: '', searchGapIds: [], requestedAction: '' };
function props(overrides: Partial<SearchAssessmentTaskProps> = {}): SearchAssessmentTaskProps { return { variant, mode: 'EVALUATION', draft, locked: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z', ...overrides }; }
describe('SearchAssessmentTask', () => {
  it('renders labeled facts and no text or dropdown controls', () => { const markup = renderToStaticMarkup(SearchAssessmentTask(props())); expect(markup).toContain('Sistemas reportados como verificados'); expect(markup).not.toMatch(/<textarea|<select|<input/); });
  it('submits search gaps as IDs alongside the assessment and action', () => {
    const onSubmitDecision = vi.fn(); const ids = variant.options.searchGaps.slice(0, 2).map(({ id }) => id);
    const tree = SearchAssessmentTask(props({ onSubmitDecision, draft: { assessment: 'INSUFFICIENT', searchGapIds: ids, requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } }));
    const form = elements(tree).find(({ type }) => type === 'form'); (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ selectedValue: { assessment: 'INSUFFICIENT', searchGapIds: [...ids].sort(), requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } });
  });
  it('shows a submitted Search decision read-only', () => {
    const taskProps = props({ draft: { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }, locked: true, submitted: true } as unknown as Partial<SearchAssessmentTaskProps>);
    const markup = renderToStaticMarkup(SearchAssessmentTask(taskProps));
    expect(markup).toContain('Respuesta registrada');
    expect(markup).not.toContain('Registrar valoración');
    expect(markup).toContain('Sistemas reportados como verificados');
  });
});

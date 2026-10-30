import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1GoldenVariant } from '../content/caseVariants';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1TriplexWorksVariant } from '../content/triplexWorksCase';
import { RoutingTask, type RoutingTaskProps } from './RoutingTask';
function elements(node: ReactNode): React.ReactElement[] { if (Array.isArray(node)) return node.flatMap(elements); if (!isValidElement(node)) return []; const element = node as React.ReactElement<{ children?: ReactNode }>; return [element, ...elements(element.props.children)]; }
const variant = createMesa1CaseVariants(createFoundationBundle())[0];
const draft: RoutingTaskProps['draft'] = { selectedAreaIds: [] };
describe('RoutingTask', () => {
  it('uses only case area buttons and submits selected semantic IDs', () => {
    const onSubmitDecision = vi.fn();
    const tree = RoutingTask({ variant, mode: 'EVALUATION', draft: { selectedAreaIds: [variant.options.areas[0].id, variant.options.areas[1].id] }, locked: false, onDraftChange: vi.fn(), onSubmitDecision, onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z' });
    const markup = renderToStaticMarkup(tree); expect(markup).not.toMatch(/<textarea|<select|<input/);
    const form = elements(tree).find(({ type }) => type === 'form'); (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ selectedValue: { selectedAreaIds: [variant.options.areas[0].id, variant.options.areas[1].id].sort() } });
  });
  it('toggles selected areas using aria-pressed buttons', () => {
    const onDraftChange = vi.fn(); const tree = RoutingTask({ variant, mode: 'PRACTICE', draft, locked: false, onDraftChange, onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn() });
    const areaButton = elements(tree).filter(({ type }) => type === 'button')[0]!;
    expect((areaButton.props as { 'aria-pressed': boolean })['aria-pressed']).toBe(false);
    (areaButton.props as { onClick: () => void }).onClick();
    expect(onDraftChange.mock.calls[0][0].selectedAreaIds).toHaveLength(1);
    expect(variant.options.areas.some(({ id }) => onDraftChange.mock.calls[0][0].selectedAreaIds.includes(id))).toBe(true);
  });
  it('shows submitted Routing read-only without exposing stage evidence early', () => {
    const golden = createMesa1GoldenVariant(createGoldenKnowledgeBundle());
    const taskProps = { variant: golden, mode: 'EVALUATION' as const, draft: { selectedAreaIds: golden.options.areas.map(({ id }) => id) }, locked: true, submitted: true, showSearchEvidence: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn() } as unknown as RoutingTaskProps;
    const markup = renderToStaticMarkup(RoutingTask(taskProps));
    expect(markup).toContain('Respuesta registrada');
    expect(markup).not.toContain('Registrar turnado');
    expect(markup).not.toContain('Búsqueda: DRH_CONTRATOS');
    expect(markup).not.toContain('Búsqueda: DEPENDENCIA_SOLICITANTE');
  });
  it('renders the Golden routing distractor from its case catalog', () => {
    const golden = createMesa1GoldenVariant(createGoldenKnowledgeBundle());
    const markup = renderToStaticMarkup(RoutingTask({ variant: golden, mode: 'EVALUATION', draft: { selectedAreaIds: [] }, locked: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn() }));
    expect(markup).toContain('Otra área universitaria');
    expect(markup).toContain('no la identifican como custodio');
    expect(markup).toContain('Dirección de Recursos Humanos');
    expect(markup).toContain('Dependencia solicitante del servicio');
  });

  it('keeps Triplex search documents out of Routing before the Search stage', () => {
    const triplex = createMesa1TriplexWorksVariant(createTriplexWorksKnowledgeBundle());
    const markup = renderToStaticMarkup(RoutingTask({ variant: triplex, mode: 'EVALUATION', draft: { selectedAreaIds: [] }, locked: false, showSearchEvidence: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn() }));
    expect(markup).not.toContain('Contrato de obra OP-CCVE-014-2025');
    expect(markup).not.toContain('CM-OP-CCVE-014-2025-01');
  });
});

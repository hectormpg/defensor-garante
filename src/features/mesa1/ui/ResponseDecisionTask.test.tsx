import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createFoundationalScholarshipKnowledgeBundle } from '../content/foundationalScholarshipKnowledgeBundle';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1TriplexWorksVariant } from '../content/triplexWorksCase';
import { ResponseDecisionTask } from './ResponseDecisionTask';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const variant = createMesa1CaseVariants(createFoundationBundle())[0];

describe('ResponseDecisionTask', () => {
  it('keeps Practice actions limited by the current workflow state', () => {
    const tree = ResponseDecisionTask({
      variant, mode: 'PRACTICE', caseState: 'SUBSTANTIVE_ANALYSIS_REQUIRED',
      draft: { outcome: '' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    });
    const choices = elements(tree).filter(({ type, props: itemProps }) => type === 'button' && (itemProps as { 'aria-pressed'?: boolean })['aria-pressed'] !== undefined);
    expect(choices).toHaveLength(1);
    expect((choices[0]!.props as { children?: ReactNode }).children).toBeDefined();
    expect(elements(tree).some(({ type }) => type === 'textarea' || type === 'select')).toBe(false);
  });

  it('records forwarding to Mesa 2 as a typed workflow transition', () => {
    const onSubmitDecision = vi.fn();
    const tree = ResponseDecisionTask({
      variant, mode: 'EVALUATION', caseState: 'SUBSTANTIVE_ANALYSIS_REQUIRED',
      draft: { outcome: 'CONTINUE_TO_MESA2' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision, onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z',
    });
    const form = elements(tree).find(({ type }) => type === 'form');
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).toHaveBeenCalledOnce();
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ decisionPointId: 'mesa1-response-outcome', selectedValue: { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' } });
  });

  it('does not submit a stale action that is unavailable in the current state', () => {
    const onSubmitDecision = vi.fn();
    const tree = ResponseDecisionTask({
      variant, mode: 'PRACTICE', caseState: 'SUBSTANTIVE_ANALYSIS_REQUIRED',
      draft: { outcome: 'RESPOND_DIRECTLY' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision, onReturnToOffice: vi.fn(),
    });
    const form = elements(tree).find(({ type }) => type === 'form');
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).not.toHaveBeenCalled();
  });

  it('shows a submitted Response decision read-only', () => {
    const taskProps = {
      variant, mode: 'EVALUATION' as const, caseState: 'RESPONSE_READY' as const,
      draft: { outcome: 'CONTINUE_TO_MESA2' as const }, locked: true, submitted: true,
      onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    };
    const tree = ResponseDecisionTask(taskProps as unknown as Parameters<typeof ResponseDecisionTask>[0]);
    const markup = elements(tree).map(({ props: itemProps }) => String((itemProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(markup).toContain('Respuesta registrada');
    expect(markup).not.toContain('Registrar salida');
  });

  it('keeps the Foundational case-authored follow-up choice available during Evaluation', () => {
    const foundational = createMesa1CaseVariants(createFoundationalScholarshipKnowledgeBundle())
      .find(({ variantId }) => variantId === 'BECA_APOYO_FOUNDATIONAL_V1')!;
    const tree = ResponseDecisionTask({
      variant: foundational, mode: 'EVALUATION', caseState: 'RESPONSE_READY',
      draft: { outcome: '' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    });
    const markup = renderToStaticMarkup(tree);

    expect(markup).toContain('Mantener abierto el expediente y solicitar búsqueda adicional');
    expect(markup).toContain('Continuar con análisis documental');
  });

  it('preserves the Golden introductory response choices during Evaluation', () => {
    const golden = createMesa1CaseVariants(createGoldenKnowledgeBundle())
      .find(({ variantId }) => variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1')!;
    const tree = ResponseDecisionTask({
      variant: golden, mode: 'EVALUATION', caseState: 'RESPONSE_READY',
      draft: { outcome: '' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    });
    const markup = renderToStaticMarkup(tree);

    expect(markup).toContain('Continuar a análisis de Mesa 2');
    expect(markup).not.toContain('Solicitar búsqueda adicional');
  });

  it('offers the authored continuation when the frozen case bundle supports Recovery', () => {
    const triplex = createMesa1TriplexWorksVariant(createTriplexWorksKnowledgeBundle());
    const tree = ResponseDecisionTask({
      variant: triplex, mode: 'EVALUATION', caseState: 'RESPONSE_READY',
      searchRecoveryEnabled: true, draft: { outcome: '' }, locked: false,
      onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    });

    expect(renderToStaticMarkup(tree)).toContain('Mantener abierta la búsqueda de información material');
  });
});

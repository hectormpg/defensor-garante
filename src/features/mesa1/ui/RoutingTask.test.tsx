import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { RoutingTask, type RoutingTaskProps } from './RoutingTask';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const variant = createMesa1CaseVariants(createFoundationBundle())[0];
const draft: RoutingTaskProps['draft'] = { areaNames: '', rationale: '' };

describe('RoutingTask', () => {
  it('requires at least one named area and submits a typed routing decision', () => {
    const onSubmitDecision = vi.fn();
    const tree = RoutingTask({ variant, mode: 'EVALUATION', draft, locked: false, onDraftChange: vi.fn(), onSubmitDecision, onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z' });
    const form = elements(tree).find(({ type }) => type === 'form');
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).not.toHaveBeenCalled();

    const validTree = RoutingTask({ variant, mode: 'EVALUATION', draft: { areaNames: 'Recursos Humanos\nArchivo General', rationale: 'Atender componentes identificados.' }, locked: false, onDraftChange: vi.fn(), onSubmitDecision, onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z' });
    const validForm = elements(validTree).find(({ type }) => type === 'form');
    (validForm?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).toHaveBeenCalledOnce();
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ decisionType: 'ROUTING', decisionPointId: 'mesa1-area-routing', selectedValue: { areas: ['Recursos Humanos', 'Archivo General'] } });
  });

  it('allows Practice draft revision after formative feedback', () => {
    const onDraftChange = vi.fn();
    const tree = RoutingTask({ variant, mode: 'PRACTICE', draft, locked: false, onDraftChange, onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn() });
    const field = elements(tree).find(({ type, props: fieldProps }) => type === 'textarea' && (fieldProps as { name?: string }).name === 'areaNames');
    (field?.props as { onChange: (event: { target: { value: string } }) => void }).onChange({ target: { value: 'Tesorería' } });
    expect(onDraftChange).toHaveBeenCalledWith({ ...draft, areaNames: 'Tesorería' });
  });
});

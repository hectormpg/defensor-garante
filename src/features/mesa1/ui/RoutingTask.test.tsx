import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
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
});

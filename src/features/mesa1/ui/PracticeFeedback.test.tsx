import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { evaluateMesa1Decision } from '../foundationAdapter';
import { PracticeFeedback } from './PracticeFeedback';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const { bundle, snapshot, decisions } = createFoundationGoldenCase();
const result = evaluateMesa1Decision(snapshot, decisions[1], bundle, 'PRACTICE');

describe('PracticeFeedback', () => {
  it('identifies the affected competency and traceable rule reasoning while allowing revision', () => {
    const onRevise = vi.fn();
    const tree = PracticeFeedback({ result, seed: 42, onRevise, onRetryEquivalent: vi.fn() });
    const text = elements(tree).map(({ props }) => String((props as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).toContain('C2');
    expect(text).toContain('rule-golden-incorrect');
    expect(text).toContain('Criterio sintético de acceso');
    const revise = elements(tree).find(({ type, props }) => type === 'button' && (props as { children?: ReactNode }).children === 'Revisar decisión');
    (revise?.props as { onClick: () => void }).onClick();
    expect(onRevise).toHaveBeenCalledOnce();
  });

  it('requests another practice case without replacing the prior practice result', () => {
    const onRetryEquivalent = vi.fn();
    const tree = PracticeFeedback({ result, seed: 42, onRevise: vi.fn(), onRetryEquivalent });
    const retry = elements(tree).find(({ type, props }) => type === 'button' && (props as { children?: ReactNode }).children === 'Intentar otro caso de práctica');
    (retry?.props as { onClick: () => void }).onClick();
    expect(onRetryEquivalent).toHaveBeenCalledWith(43);
    expect(result.findings).toHaveLength(1);
  });

  it('shows a four-stage practice close without implying legal validation', () => {
    const tree = PracticeFeedback({ result, seed: 42, completedStages: 4, decisionCount: 4, onRevise: vi.fn(), onRetryEquivalent: vi.fn() });
    const markup = renderToStaticMarkup(tree);
    expect(markup).toContain('Práctica completada');
    expect(markup).toContain('4 etapas realizadas · 4 decisiones registradas.');
    expect(markup).toContain('Completar el flujo no implica validación jurídica de tus decisiones.');
    expect(markup).toContain('Revisar recorrido');
    expect(markup).toContain('Iniciar otra práctica');
  });

  it('does not describe an ungraded registration as a review of performance', () => {
    const noApplicableRules = {
      ...result,
      ruleEvaluations: result.ruleEvaluations.map((evaluation) => ({ ...evaluation, applicable: false })),
      findings: [],
    };
    const markup = renderToStaticMarkup(PracticeFeedback({ result: noApplicableRules, seed: 42, onRevise: vi.fn(), onRetryEquivalent: vi.fn() }));
    expect(markup).toContain('<h1>Decisión registrada</h1>');
    expect(markup).toContain('Sin calificación');
    expect(markup).not.toContain('<h1>Revisa tu actuación</h1>');
  });
});

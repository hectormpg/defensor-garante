import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { evaluateMesa1Decision } from '../foundationAdapter';
import { evaluateAccreditation, MESA1_ACCREDITATION_POLICY } from '../domain/accreditation';
import { ResultReview } from './ResultReview';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const { bundle, snapshot, decisions } = createFoundationGoldenCase();
const result = evaluateMesa1Decision(snapshot, decisions[1], bundle, 'EVALUATION');
const accreditation = evaluateAccreditation({ globalScore: result.score.globalScore, competencyProfile: result.score.competencyProfile, findings: result.findings }, MESA1_ACCREDITATION_POLICY);

describe('ResultReview', () => {
  it('hides correctness, score and foundation feedback until Evaluation is submitted', () => {
    const tree = ResultReview({ submitted: false, result, accreditation });
    const text = elements(tree).map(({ props }) => String((props as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).toMatch(/después de enviar/i);
    expect(text).not.toContain(String(result.score.globalScore));
    expect(elements(tree).some(({ type }) => type === 'button' || type === 'textarea' || type === 'input')).toBe(false);
  });

  it('shows a read-only result, severity, competencies, source and accreditation after submission', () => {
    const tree = ResultReview({ submitted: true, result, accreditation });
    const text = elements(tree).map(({ props }) => String((props as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).toContain(String(result.score.globalScore));
    expect(text).toContain('CRITICAL');
    expect(text).toContain('C2');
    expect(text).toContain('Fuente jurídica sintética para fixture');
    expect(elements(tree).some(({ type }) => type === 'button' || type === 'textarea' || type === 'input')).toBe(false);
  });
});

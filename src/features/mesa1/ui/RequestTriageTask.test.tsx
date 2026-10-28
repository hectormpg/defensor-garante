import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { RequestTriageTask, type RequestTriageTaskProps } from './RequestTriageTask';
import { TaskWorkspace } from './TaskWorkspace';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const variant = createMesa1CaseVariants(createFoundationBundle())[0];
const emptyDraft: RequestTriageTaskProps['draft'] = {
  requestSummary: '', clarificationNeeded: false, clarificationQuestion: '', competence: '', alreadyPublic: '', rationale: '',
};
function props(overrides: Partial<RequestTriageTaskProps> = {}): RequestTriageTaskProps {
  return {
    variant, mode: 'EVALUATION', draft: emptyDraft, locked: false,
    onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onRequestGuidance: vi.fn(),
    onReturnToOffice: vi.fn(),
    now: () => '2026-10-28T17:00:00.000Z', ...overrides,
  };
}

describe('RequestTriageTask', () => {
  it('shows the complete request and case facts without exposing expected answers in Evaluation', () => {
    const tree = RequestTriageTask(props());
    const text = elements(tree).map(({ props: itemProps }) => String((itemProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).toContain(variant.caseDefinition.title);
    expect(text).toContain(variant.caseDefinition.narrative);
    expect(text).toContain(variant.caseDefinition.documents[0].content);
    expect(text).not.toMatch(/respuesta correcta|decisión esperada|fundamento aplicable|pista/i);
    expect(elements(tree).some(({ props: itemProps }) => (itemProps as { children?: ReactNode }).children === 'Solicitar pista')).toBe(false);
  });

  it('emits a typed decision only when the required draft is valid', () => {
    const onSubmitDecision = vi.fn();
    const tree = RequestTriageTask(props({ onSubmitDecision }));
    const form = elements(tree).find(({ type }) => type === 'form');
    expect(form).toBeDefined();
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).not.toHaveBeenCalled();

    const validTree = RequestTriageTask(props({
      onSubmitDecision,
      draft: { requestSummary: 'Montos pagados del periodo', clarificationNeeded: false, clarificationQuestion: '', competence: 'PARTIAL', alreadyPublic: 'NO', rationale: 'Dos componentes solicitados.' },
    }));
    const validForm = elements(validTree).find(({ type }) => type === 'form');
    (validForm?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).toHaveBeenCalledOnce();
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ decisionType: 'CLASSIFICATION', selectedValue: { competence: 'PARTIAL' }, submissionState: 'ACTIVE' });
  });

  it('offers optional guidance only in Practice and leaves the canonical case untouched', () => {
    const onRequestGuidance = vi.fn();
    const before = variant.caseDefinition;
    const tree = RequestTriageTask(props({ mode: 'PRACTICE', onRequestGuidance }));
    const guidance = elements(tree).find(({ props: itemProps }) => (itemProps as { children?: ReactNode }).children === 'Solicitar pista');
    expect(guidance).toBeDefined();
    (guidance?.props as { onClick: () => void }).onClick();
    expect(onRequestGuidance).toHaveBeenCalledOnce();
    expect(variant.caseDefinition).toBe(before);
  });

  it('keeps a controlled draft when returning to the diorama', () => {
    const draft = { ...emptyDraft, requestSummary: 'Revisar nómina del periodo' };
    const onReturnToOffice = vi.fn();
    const tree = TaskWorkspace({
      pointId: 'INBOX', title: variant.caseDefinition.title, draft,
      onReturnToOffice, children: <p>{draft.requestSummary}</p>,
    });
    const returnButton = elements(tree).find(({ type }) => type === 'button');
    (returnButton?.props as { onClick: () => void }).onClick();
    expect(onReturnToOffice).toHaveBeenCalledOnce();
    expect(draft.requestSummary).toBe('Revisar nómina del periodo');
  });
});

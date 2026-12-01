import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore Node typings are intentionally not part of the browser app.
import { readFileSync } from 'node:fs';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createFoundationalScholarshipKnowledgeBundle } from '../content/foundationalScholarshipKnowledgeBundle';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1TriplexWorksVariant } from '../content/triplexWorksCase';
import { createMesa1GoldenVariant } from '../content/caseVariants';
import { ChoiceGroup, RequestTriageTask, type RequestTriageTaskProps } from './RequestTriageTask';

function elements(node: ReactNode): React.ReactElement[] { if (Array.isArray(node)) return node.flatMap(elements); if (!isValidElement(node)) return []; const element = node as React.ReactElement<{ children?: ReactNode }>; return [element, ...elements(element.props.children)]; }
const variant = createMesa1CaseVariants(createFoundationBundle())[0];
const emptyDraft: RequestTriageTaskProps['draft'] = { requestedInformationIds: [], clarificationAssessment: '', competence: '', alreadyPublic: '' };
function props(overrides: Partial<RequestTriageTaskProps> = {}): RequestTriageTaskProps { return { variant, mode: 'EVALUATION', draft: emptyDraft, locked: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onRequestGuidance: vi.fn(), onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z', ...overrides }; }

describe('RequestTriageTask', () => {
  it('preserves every valid remuneration decision payload across classic and documentary presentations', () => {
    const remuneration = createMesa1CaseVariants(createFoundationBundle()).find(item => item.variantId === 'NOMINA_DIRECT_ROUTING_V1')!;
    const ids = remuneration.requestedInformationOptions.map(item => item.id);
    let compared = 0;
    for (let mask = 1; mask < 2 ** ids.length; mask++) {
      for (const clarification of remuneration.options.clarification) for (const competence of remuneration.options.competence) for (const publication of remuneration.options.publication) {
        const draft: RequestTriageTaskProps['draft'] = { requestedInformationIds: ids.filter((_, index) => mask & (1 << index)), clarificationAssessment: clarification.id, competence: competence.id, alreadyPublic: publication.id };
        const decisions: unknown[] = [];
        for (const documentary of [false, true]) {
          const tree = RequestTriageTask(props({ variant: remuneration, mode: 'PRACTICE', documentary, draft, onSubmitDecision: decision => decisions.push(decision) }));
          const form = elements(tree).find(element => element.type === 'form')!;
          (form.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault() {} });
        }
        expect(decisions).toHaveLength(2);
        expect(decisions[1]).toEqual(decisions[0]);
        compared++;
      }
    }
    expect(compared).toBe(224);
  });

  it('unifies standard Practice and Evaluation INBOX receptions on the 2.5D desk while keeping the experimental workbench isolated', () => {
    const remuneration = createMesa1CaseVariants(createFoundationBundle()).find(item => item.variantId === 'NOMINA_DIRECT_ROUTING_V1')!;
    const practiceMarkup = renderToStaticMarkup(RequestTriageTask(props({ variant: remuneration, mode: 'PRACTICE', documentary: true })));
    expect(practiceMarkup).toContain('golden-desk');
    expect(practiceMarkup).toContain('Expediente de práctica');
    expect(practiceMarkup).toContain('Solicitar pista');
    expect(practiceMarkup).not.toContain('expected');
    expect(practiceMarkup).not.toContain('Plumón');
    const evalMarkup = renderToStaticMarkup(RequestTriageTask(props({ variant: remuneration, mode: 'EVALUATION', documentary: false })));
    expect(evalMarkup).toContain('golden-desk');
    expect(evalMarkup).toContain('Expediente de evaluación');
    expect(evalMarkup).not.toContain('Solicitar pista');
    const golden = createMesa1GoldenVariant(createGoldenKnowledgeBundle());
    expect(renderToStaticMarkup(RequestTriageTask(props({ variant: golden, documentary: true })))).toContain('golden-desk');
    const experimentalMarkup = renderToStaticMarkup(RequestTriageTask(props({ variant: remuneration, mode: 'PRACTICE', experimentalWorkbench: true })));
    expect(experimentalMarkup).not.toContain('golden-desk');
  });
  it('offers a distinct partial publication decision', () => {
    const markup = renderToStaticMarkup(RequestTriageTask(props()));
    expect(markup).toContain('Parte de la información ya está publicada');
  });
  it('renders case facts and structured buttons without free-text controls or notes', () => {
    const tree = RequestTriageTask(props()); const markup = renderToStaticMarkup(tree);
    expect(markup).toContain(variant.caseDefinition.title); expect(markup).toContain('¿Qué información se solicita?');
    expect(markup).not.toMatch(/<textarea|<select|<input|Notas para el expediente/);
    expect((markup.match(/aria-pressed="false"/g) ?? []).length).toBeGreaterThan(5);
  });
  it('explains multiple selection and separates selection from registration', () => {
    const markup = renderToStaticMarkup(RequestTriageTask(props()));
    expect(markup).toContain('Selecciona todas las opciones que consideres aplicables.');
    expect(markup).toContain('Anotar mantiene tus selecciones en este borrador. El expediente cambia solo al confirmar el registro.');
    expect(markup).not.toMatch(/\d+ opciones correctas/i);
  });
  it('uses specific requested information labels supported by case facts', () => {
    const scholarship = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'BECA_SOLICITUD_MULTIAREA_V1')!;
    const markup = renderToStaticMarkup(RequestTriageTask(props({ variant: scholarship })));
    expect(markup).toContain('Convocatorias');
    expect(markup).toContain('Registros de entrega');
    expect(markup).toContain('Montos agregados');
    expect(markup).toContain('Periodos solicitados');
    expect(scholarship.options.requestedInformation.map(({ id }) => id)).toEqual(expect.arrayContaining(['beca_solicitud_multiarea_v1:convocatorias', 'beca_solicitud_multiarea_v1:registros-entrega']));
  });
  it('shows accessible selected card styling and section completion states', () => {
    const incorrectButAnsweredId = variant.requestedInformationOptions.find(({ expected }) => expected !== true)!.id;
    const complete = { requestedInformationIds: [incorrectButAnsweredId], clarificationAssessment: 'REQUEST_SUFFICIENT' as const, competence: 'PARTIAL' as const, alreadyPublic: 'NO' as const };
    const markup = renderToStaticMarkup(RequestTriageTask(props({ draft: complete })));
    expect(markup).toMatch(/class="mesa1-choice is-selected"[^>]*aria-pressed="true"/);
    expect(markup).toContain('is-answered');
    expect(markup).toContain('aria-label="¿Qué información se solicita?: respondido"');
    expect(markup).toContain('aria-label="Valoración de aclaración: respondido"');
    expect(markup).toContain('aria-label="Valoración de competencia: respondido"');
    expect(markup).toContain('aria-label="¿La información ya está publicada?: respondido"');
    expect(markup).not.toContain('Listo');
    const selectedCardCss = readFileSync('src/features/mesa1/styles/mesa1.css', 'utf8');
    expect(selectedCardCss).toMatch(/\.mesa1-choice\.is-selected\s*\{[^}]*background:\s*var\(--mesa1-navy\)/s);
    expect(selectedCardCss).toMatch(/\.mesa1-choice\.is-selected\s*\{[^}]*color:\s*#fffefa/s);
    expect(selectedCardCss).toMatch(/\.mesa1-choice\.is-selected\s*\{[^}]*border-color:\s*var\(--mesa1-yellow\)/s);
  });
  it('identifies incomplete sections discreetly before registration is enabled', () => {
    const markup = renderToStaticMarkup(RequestTriageTask(props()));
    expect(markup).toContain('aria-label="¿Qué información se solicita?: pendiente"');
    expect(markup).toContain('Pendiente');
    expect(markup).toContain('disabled=""');
  });
  it('toggles multiple requested information IDs and replaces single selections', () => {
    const onDraftChange = vi.fn();
    const requestGroup = ChoiceGroup({ label: 'requested', options: variant.options.requestedInformation, value: [], multiple: true, disabled: false, onChange: (requestedInformationIds) => onDraftChange({ ...emptyDraft, requestedInformationIds: requestedInformationIds as never }) });
    const buttons = elements(requestGroup).filter(({ type }) => type === 'button');
    const first = buttons[0]!.props as { onClick: () => void }; const second = buttons[1]!.props as { onClick: () => void };
    first.onClick(); second.onClick();
    expect(onDraftChange.mock.calls[1][0].requestedInformationIds).toHaveLength(1);
    expect(new Set(onDraftChange.mock.calls.flatMap(([change]) => change.requestedInformationIds)).size).toBe(2);
    const clarificationGroup = ChoiceGroup({ label: 'clarification', options: variant.options.clarification, value: '', disabled: false, onChange: (clarificationAssessment) => onDraftChange({ ...emptyDraft, clarificationAssessment: clarificationAssessment as never }) });
    const clarificationButtons = elements(clarificationGroup).filter(({ type }) => type === 'button');
    (clarificationButtons[0]!.props as { onClick: () => void }).onClick(); (clarificationButtons[1]!.props as { onClick: () => void }).onClick();
    expect(onDraftChange.mock.calls.at(-1)?.[0].clarificationAssessment).toBeTruthy();
  });
  it('submits canonical domain IDs and a deterministic compatibility summary', () => {
    const onSubmitDecision = vi.fn(); const ids = variant.options.requestedInformation.slice(0, 2).map(({ id }) => id);
    const tree = RequestTriageTask(props({ onSubmitDecision, draft: { requestedInformationIds: [...ids].reverse(), clarificationAssessment: 'REQUEST_SUFFICIENT', competence: 'PARTIAL', alreadyPublic: 'NO' } }));
    const form = elements(tree).find(({ type }) => type === 'form');
    (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ selectedValue: { requestedInformationIds: [...ids].sort(), requestSummary: variant.options.requestedInformation.slice(0, 2).map(({ label }) => label).join('; '), clarificationAssessment: 'REQUEST_SUFFICIENT', competence: 'PARTIAL' } });
  });
  it('keeps the Practice hint action available', () => {
    const onRequestGuidance = vi.fn(); const tree = RequestTriageTask(props({ mode: 'PRACTICE', onRequestGuidance }));
    const hint = elements(tree).find(({ type, props: itemProps }) => type === 'button' && (itemProps as { children?: ReactNode }).children === 'Solicitar pista');
    (hint?.props as { onClick: () => void }).onClick(); expect(onRequestGuidance).toHaveBeenCalledOnce();
  });
  it('shows submitted Reception read-only and hides Search evidence until its stage', () => {
    const golden = createMesa1GoldenVariant(createGoldenKnowledgeBundle());
    const lockedProps = { ...props({ variant: golden, locked: true }), submitted: true, showSearchEvidence: false } as unknown as RequestTriageTaskProps;
    const markup = renderToStaticMarkup(RequestTriageTask(lockedProps));
    expect(markup).toContain('Solo lectura');
    expect(markup).not.toContain('Registrar decisión');
    expect(markup).not.toContain('Búsqueda: DRH_CONTRATOS');
    expect(markup).not.toContain('Búsqueda: DEPENDENCIA_SOLICITANTE');
    expect(markup).not.toContain('Solicitar pista');
    expect(markup).toContain('disabled=""');
  });

  it('keeps Foundational Search evidence out of Reception even when authored document IDs have a case prefix', () => {
    const foundational = createMesa1CaseVariants(createFoundationalScholarshipKnowledgeBundle())
      .find(({ variantId }) => variantId === 'BECA_APOYO_FOUNDATIONAL_V1')!;
    const markup = renderToStaticMarkup(RequestTriageTask(props({ variant: foundational, showSearchEvidence: false })));

    expect(markup).not.toContain('El equipo reportó que consultó la vista electrónica sintética');
    expect(markup).not.toContain('La unidad consultó las conciliaciones sintéticas');
    expect(markup).toContain('Referencia pública sintética del programa');
  });

  it('keeps Triplex search documents out of Reception before the Search stage', () => {
    const triplex = createMesa1TriplexWorksVariant(createTriplexWorksKnowledgeBundle());
    const markup = renderToStaticMarkup(RequestTriageTask(props({ variant: triplex, showSearchEvidence: false })));
    expect(markup).not.toContain('Contrato de obra OP-CCVE-014-2025');
    expect(markup).not.toContain('CM-OP-CCVE-014-2025-01');
    expect(markup).not.toContain('3840000');
    expect(markup).not.toContain('4176000');
  });
});

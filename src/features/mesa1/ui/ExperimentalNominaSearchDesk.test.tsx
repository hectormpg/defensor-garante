import { describe, expect, it, vi } from 'vitest';
import { createElement, isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createNominaFullProcessPracticeVariant, NOMINA_FULL_PROCESS_AREA_IDS } from '../content/caseVariants/nominaFullProcessPractice';
import { ExperimentalNominaSearchDesk, getSearchMissionProgress, selectTurnedNominaDocuments } from './ExperimentalNominaSearchDesk';
import type { SearchAssessmentTaskProps } from './SearchAssessmentTask';

const variant = createNominaFullProcessPracticeVariant(createFoundationBundle());
const draft: SearchAssessmentTaskProps['draft'] = { assessment: '', searchGapIds: [], requestedAction: '' };
const docs = variant.caseDefinition.documents.filter(({ documentId }) => documentId.startsWith('search-'));

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

function props(overrides: Partial<SearchAssessmentTaskProps> = {}): SearchAssessmentTaskProps {
  return {
    variant, mode: 'PRACTICE', draft, locked: false,
    onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(),
    routingDecision: { selectedValue: { selectedAreaIds: Object.values(NOMINA_FULL_PROCESS_AREA_IDS) } } as unknown as SearchAssessmentTaskProps['routingDecision'],
    ...overrides,
  };
}

function deskMarkup(overrides: Partial<Parameters<typeof ExperimentalNominaSearchDesk>[0]> = {}): string {
  return renderToStaticMarkup(createElement(ExperimentalNominaSearchDesk, {
    ...props(), documents: docs, canRegisterAssessment: false, canRegisterRecovery: false,
    children: [createElement('form', { 'data-search-operation': 'assessment' }, createElement('button', { type: 'submit' }, 'Registrar valoración')), null],
    ...overrides,
  }));
}

describe('ExperimentalNominaSearchDesk', () => {
  it('shows mission progress from observable actions without predicting a correct answer', () => {
    const initial = getSearchMissionProgress({ availableDocumentCount: 2, openedDocumentCount: 0, comparedDocuments: false, findingCount: 0, decisionReady: false, registered: false });
    expect(initial.completedCount).toBe(0);
    expect(initial.nextAction).toBe('Abre una constancia turnada.');

    const afterOpening = getSearchMissionProgress({ availableDocumentCount: 2, openedDocumentCount: 2, comparedDocuments: false, findingCount: 0, decisionReady: false, registered: false });
    expect(afterOpening.completedCount).toBe(1);
    expect(afterOpening.nextAction).toBe('Contrasta las dos constancias.');

    const prepared = getSearchMissionProgress({ availableDocumentCount: 2, openedDocumentCount: 2, comparedDocuments: true, findingCount: 1, decisionReady: true, registered: false });
    expect(prepared.completedCount).toBe(4);
    expect(prepared.nextAction).toBe('Revisa el borrador para registrarlo.');
    expect(prepared.steps.map(({ label }) => label)).toEqual(['Consultar constancias', 'Comparar fuentes', 'Organizar hallazgos', 'Preparar actuación']);
  });

  it('offers a reachable comparison action when only one constancia was turned', () => {
    const oneTurned = getSearchMissionProgress({ availableDocumentCount: 1, openedDocumentCount: 0, comparedDocuments: false, findingCount: 0, decisionReady: false, registered: false });
    expect(oneTurned.steps[0]).toEqual({ label: 'Consultar constancias', complete: false });
    expect(oneTurned.nextAction).toBe('Abre una constancia turnada.');

    const opened = getSearchMissionProgress({ availableDocumentCount: 1, openedDocumentCount: 1, comparedDocuments: false, findingCount: 0, decisionReady: false, registered: false });
    expect(opened.steps[0]).toEqual({ label: 'Consultar constancias', complete: true });
    expect(opened.nextAction).toBe('Contrasta la constancia con la solicitud.');
  });

  it('keeps the registered mission state coherent and marks preparation as complete', () => {
    const registered = getSearchMissionProgress({ availableDocumentCount: 2, openedDocumentCount: 2, comparedDocuments: true, findingCount: 1, decisionReady: false, registered: true });
    expect(registered.completedCount).toBe(4);
    expect(registered.steps.map(({ complete }) => complete)).toEqual([true, true, true, true]);
    expect(registered.nextAction).toMatch(/registrada/i);
    const markup = deskMarkup({ submitted: true });
    expect(markup).toContain('ACTUACIÓN REGISTRADA · SOLO LECTURA');
    expect(markup).not.toContain('INVESTIGACIÓN EN CURSO');
  });

  it('keeps the review document dialog visibly grounded in the 2.5D desk', () => {
    const markup = deskMarkup();
    expect(markup).toContain('Revisar y registrar');
    expect(markup).toContain('class="document-review"');
  });

  it('only opens constancias whose simulated areas were actually registered in Turnado', () => {
    expect(selectTurnedNominaDocuments(docs, [NOMINA_FULL_PROCESS_AREA_IDS.payments]).map(({ documentId }) => documentId))
      .toEqual(['search-nomina-full-process-practice-v1-payments-report']);
    expect(selectTurnedNominaDocuments(docs, []).map(({ documentId }) => documentId)).toEqual([]);
    const html = deskMarkup({ ...props({ routingDecision: undefined }), documents: [] });
    expect(html).toContain('No se turnó esta carpeta. No indica si existen otros documentos.');
    expect(html).not.toContain('PAGOS-ENSAYO-01');
  });

  it('presents the request, turnado folders, source excerpts, comparison and a temporary findings tray', () => {
    const html = deskMarkup();
    expect(html).toContain('data-testid="experimental-nomina-search-desk"');
    expect(html).toContain('Mesa simulada de Liquidación de Pagos');
    expect(html).toContain('Archivo auxiliar simulado de Nómina');
    expect(html).toContain('MATERIAL FICTICIO DE PRÁCTICA');
    expect(html).toContain('Comparar constancias');
    expect(html).toContain('Cita original');
    expect(html).toContain('Procedencia');
    expect(html).toContain('Interpretación del jugador');
    expect(html).toContain('Apuntes temporales · no forman parte del registro');
    expect(html).toContain('Progreso de la misión');
    expect(html).not.toMatch(/respuesta correcta|opción esperada|calificación jurídica/i);
  });

  it('separates research feedback from the status of a registered act', () => {
    const html = deskMarkup();
    expect(html).toContain('aria-label="Respuesta de la mesa"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-label="Estado del registro"');
    expect(html).toContain('Borrador en preparación');
  });

  it('does not repeat a citation action beside every paragraph before the player focuses a fragment', () => {
    const html = deskMarkup();
    expect(html).not.toMatch(/aria-label="Incorporar cita:/);
    expect(html.match(/aria-pressed="false"/gu)?.length).toBeGreaterThan(0);
  });

  it('exposes a dedicated comparison surface with selectable excerpts and separate reference zones', () => {
    const html = deskMarkup();
    expect(html).toContain('aria-label="Superficie de trabajo documental"');
    expect(html).toContain('aria-label="Mesa de comparación documental"');
    expect(html).toContain('aria-label="Enfocar zona del escritorio"');
    expect(html).toContain('aria-label="Enfocar constancia"');
    expect(html).toMatch(/<button type="button" class="nomina-search__fragment[^>]*aria-pressed="false"/u);
    expect(html).toContain('aria-label="Hallazgos temporales y herramientas de decisión"');
  });

  it('keeps the decision entry limited to the existing Search payload', () => {
    const submitted: unknown[] = [];
    const searchProps = props({ draft: {
      assessment: 'INSUFFICIENT', searchGapIds: [variant.options.searchGaps[0].id], requestedAction: 'REQUEST_ADDITIONAL_SEARCH',
    }, onSubmitDecision: (decision) => submitted.push(decision) });
    const assessmentForm = createElement('form', { 'data-search-operation': 'assessment', onSubmit: (event: { preventDefault(): void }) => event.preventDefault() });
    const tree = createElement(ExperimentalNominaSearchDesk, {
      ...searchProps, documents: docs, canRegisterAssessment: true, canRegisterRecovery: false,
      children: [assessmentForm, null],
    });
    const form = elements(tree).find((element) => element.type === 'form');
    expect(form).toBeDefined();
    expect(Object.keys(searchProps.draft).sort()).toEqual(['assessment', 'requestedAction', 'searchGapIds']);
    expect(submitted).toEqual([]);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { createElement, isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1Decision, type Mesa1Decision } from '../foundationAdapter';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { RoutingTask, type RoutingTaskProps } from './RoutingTask';
import { ExperimentalTurnadoDesk } from './ExperimentalTurnadoDesk';
import { RECEPTION_PENDING_SOURCES, type ReceptionEvidenceItem } from './ReceptionEvidenceWorkbench';

const variant = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'NOMINA_DIRECT_ROUTING_V1')!;
const evidence: readonly ReceptionEvidenceItem[] = [
  { id: 'OBJECT', label: 'Objeto', quote: 'montos brutos de remuneraciones pagadas', sourceDocument: 'Solicitud ficticia · Práctica' },
  { id: 'PERIOD', label: 'Periodo', quote: 'el año anterior', sourceDocument: 'Solicitud ficticia · Práctica' },
  { id: 'FORMAT', label: 'Modalidad', quote: 'formato CSV a través de este portal', sourceDocument: 'Solicitud ficticia · Práctica' },
];
const receptionDecision: Mesa1Decision = createMesa1Decision({
  decisionId: `${variant.caseDefinition.caseId}:triage:1`,
  caseId: variant.caseDefinition.caseId,
  decisionPointId: 'mesa1-request-triage',
  decisionType: 'CLASSIFICATION',
  selectedValue: {
    requestedInformationIds: [variant.requestedInformationOptions[0].id],
    requestSummary: variant.requestedInformationOptions[0].label,
    clarificationAssessment: 'REQUEST_SUFFICIENT',
    clarificationNeeded: false,
    competence: 'UNDETERMINED',
    alreadyPublic: 'UNCERTAIN',
  },
  timestamp: '2026-11-11T12:00:00.000Z',
  submissionState: 'SUBMITTED',
});
const routingDraft: RoutingTaskProps['draft'] = { selectedAreaIds: [variant.options.areas[0].id] };

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

function markup(overrides: Partial<Parameters<typeof ExperimentalTurnadoDesk>[0]> = {}): string {
  return renderToStaticMarkup(createElement(ExperimentalTurnadoDesk, {
    variant,
    mode: 'PRACTICE',
    receptionDecision,
    receptionEvidence: evidence,
    pendingSources: RECEPTION_PENDING_SOURCES,
    draft: routingDraft,
    locked: false,
    submitted: false,
    onDraftChange: vi.fn(),
    onReturnToOffice: vi.fn(),
    children: createElement('form', null, createElement('button', { type: 'submit' }, 'Registrar turnado')),
    ...overrides,
  }));
}

describe('ExperimentalTurnadoDesk', () => {
  it('uses the registered Reception quotes, provenance, pending sources, Case Bank area and synthetic record in the work document', () => {
    const html = markup();
    expect(html).toContain('montos brutos de remuneraciones pagadas');
    expect(html).toContain('el año anterior');
    expect(html).toContain('formato CSV a través de este portal');
    expect(html.match(/Procedencia: Solicitud ficticia · Práctica/g)).toHaveLength(9);
    expect(html).toContain('Área que conserva la documentación');
    expect(html).toContain('Existencia de versiones públicas');
    expect(html).toContain('Dirección de Recursos Humanos');
    expect(html).toContain('DOCUMENTO DE ENTRENAMIENTO · NO OFICIAL');
    expect(html).toContain('no transmite información');
  });

  it('derives the descriptive instruction from the exact Reception evidence and reflects a changed period without correcting it', () => {
    const incorrect = markup();
    const correctedCitation = evidence.map(item => item.id === 'PERIOD' ? { ...item, quote: 'del 1 de enero al 31 de marzo de 2025' } : item);
    const changed = markup({ receptionEvidence: correctedCitation });
    expect(incorrect).toContain('el año anterior');
    expect(incorrect).toContain('para «el año anterior»');
    expect(incorrect).toContain('Solicitud original');
    expect(incorrect).toContain('Ficha registrada en Recepción');
    expect(incorrect).toContain('«el año anterior»');
    expect(changed).toContain('Localizar «montos brutos de remuneraciones pagadas» para «del 1 de enero al 31 de marzo de 2025».');
  });

  it('does not substitute the source period when no Reception period citation was registered', () => {
    const html = markup({ receptionEvidence: evidence.filter(item => item.id !== 'PERIOD') });
    expect(html).toContain('Localizar «montos brutos de remuneraciones pagadas» para «sin fragmento registrado».');
    expect(html).toContain('Periodo citado');
    expect(html).toContain('Sin fragmento registrado');
    expect(html).not.toContain('del 1 de enero al 31 de marzo de 2025');
    expect(html).not.toContain('Observación didáctica de integridad textual');
  });

  it('offers a fictional research card for each area before its assignment action', () => {
    const html = markup();
    expect(html).toContain('Material ficticio del ejercicio');
    expect(html).toContain('Registros de pago y concentrados mensuales');
    expect(html).toContain('Índices de transferencia y expedientes resguardados');
    expect(html).toContain('Concentrados de gasto y reportes por unidad presupuestal');
    expect(html).toContain('No describe atribuciones reales ni confirma que estos documentos existan.');
    expect(html).not.toContain('Área correcta');
    expect(html).not.toContain('Área recomendada');
  });

  it('writes a natural instruction and flags a period mismatch as textual integrity only', () => {
    const html = markup({ receptionEvidence: evidence.map(item => item.id === 'PERIOD' ? { ...item, quote: 'el trimestre' } : item) });
    expect(html).toContain('Localizar «montos brutos de remuneraciones pagadas» para «el trimestre».');
    expect(html).toContain('La modalidad solicitada es «formato CSV a través de este portal».');
    expect(html).toContain('Observación didáctica de integridad textual');
    expect(html).toContain('del 1 de enero al 31 de marzo de 2025');
    expect(html).toContain('el trimestre');
    expect(html).toContain('Esta observación no es una calificación jurídica.');
  });

  it('presents the inherited period discrepancy as two independently sourced literal citations', () => {
    const html = markup({ receptionEvidence: evidence.map(item => item.id === 'PERIOD' ? { ...item, quote: 'el trimestre' } : item) });
    expect(html.match(/Solicitud original/g)).toHaveLength(2);
    expect(html.match(/Ficha registrada en Recepción/g)).toHaveLength(2);
    expect(html.match(/«del 1 de enero al 31 de marzo de 2025»/g)).toHaveLength(2);
    expect(html.match(/«el trimestre»/g)).toHaveLength(4);
    expect(html).toContain('Observación didáctica de integridad textual · no valoración jurídica');
  });

  it('shows the complete document, citations and editable assignments in the pre-registration review', () => {
    const html = markup({ receptionEvidence: evidence.map(item => item.id === 'PERIOD' ? { ...item, quote: 'el trimestre' } : item) });
    expect(html).toContain('Documento que se registrará');
    expect(html).toContain('Localizar «montos brutos de remuneraciones pagadas» para «el trimestre».');
    expect(html).toContain('Áreas destinatarias');
    expect(html).toContain('Información de referencia');
    expect(html).toContain('Procedencia: Solicitud ficticia · Práctica');
    expect(html).toContain('Editar asignaciones');
    expect(html).toContain('Confirmar registro');
  });

  it('keeps the registered document read only and uses the existing RoutingTask submission payload', () => {
    const html = markup({ locked: true, submitted: true });
    expect(html).toContain('Documento de turnado registrado');
    expect(html).toContain('Solo lectura');
    expect(html).not.toContain('Retirar turno');
    expect(html).not.toContain('Preparar turno');
    const submitted: unknown[] = [];
    const routingProps: RoutingTaskProps = {
      variant,
      documentary: true,
      experimentalWorkbench: true,
      receptionDecision,
      receptionEvidence: evidence,
      mode: 'PRACTICE',
      draft: routingDraft,
      locked: false,
      onDraftChange: vi.fn(),
      onSubmitDecision: decision => submitted.push(decision),
      onReturnToOffice: vi.fn(),
      now: () => '2026-11-11T12:00:00.000Z',
    };
    expect(renderToStaticMarkup(createElement(RoutingTask, routingProps))).toContain('data-testid="experimental-turnado-desk"');
    const formElement = elements(RoutingTask(routingProps)).find(element => element.type === 'form') as React.ReactElement<{ onSubmit: (event: { preventDefault(): void }) => void }>;
    formElement.props.onSubmit({ preventDefault: vi.fn() });
    expect(submitted).toHaveLength(1);
    expect((submitted[0] as { selectedValue: Record<string, unknown> }).selectedValue).toEqual({ selectedAreaIds: [variant.options.areas[0].id] });
  });
});

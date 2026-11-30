import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createNominaFullProcessPracticeVariant } from '../content/caseVariants/nominaFullProcessPractice';
import type { Mesa1Decision } from '../foundationAdapter';
import { ExperimentalNominaOutputDesk } from './ExperimentalNominaOutputDesk';

const variant = createNominaFullProcessPracticeVariant(createFoundationBundle());
const searchDecision = { decisionId: 'search-1', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-search-assessment', decisionType: 'CLASSIFICATION', selectedValue: { assessment: 'INSUFFICIENT', searchGapIds: [], requestedAction: 'REQUEST_ADDITIONAL_SEARCH' }, timestamp: '2026-11-13T12:00:00.000Z', submissionState: 'ACTIVE' } as unknown as Mesa1Decision;
const routingDecision = { decisionId: 'route-1', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING', selectedValue: { selectedAreaIds: variant.options.areas.slice(0, 2).map(({ id }) => id) }, timestamp: '2026-11-13T11:00:00.000Z', submissionState: 'ACTIVE' } as unknown as Mesa1Decision;

describe('ExperimentalNominaOutputDesk', () => {
  it('shows only existing SEARCH_IN_PROGRESS response outcomes after an additional-search request', () => {
    const markup = renderToStaticMarkup(<ExperimentalNominaOutputDesk variant={variant} workflow={{ kind: 'SEARCH_IN_PROGRESS', caseState: 'SEARCH_IN_PROGRESS' }} searchDecision={searchDecision} routingDecision={routingDecision} onRegister={vi.fn()} onReturnToOffice={vi.fn()} />);
    expect(markup).toContain('Solicitar búsqueda adicional');
    expect(markup).toContain('Continuar a análisis de Mesa 2');
    expect(markup).not.toContain('Preparar respuesta directa');
    expect(markup).toContain('No hay una actuación posterior de ampliación');
  });

  it('keeps the dossier consultable while clarification is pending and blocks output registration', () => {
    const unclear = { ...searchDecision, selectedValue: { assessment: 'UNCLEAR', searchGapIds: [], requestedAction: 'CLARIFY_SEARCH_RECORD' } } as Mesa1Decision;
    const markup = renderToStaticMarkup(<ExperimentalNominaOutputDesk variant={variant} workflow={{ kind: 'CLARIFICATION_PENDING', caseState: null }} searchDecision={unclear} routingDecision={routingDecision} onRegister={vi.fn()} onReturnToOffice={vi.fn()} />);
    expect(markup).toContain('Aclaración pendiente');
    expect(markup).toContain('reporte de Liquidación de Pagos');
    expect(markup).not.toContain('Preparar respuesta directa');
    expect(markup).not.toContain('Revisar y registrar actuación');
    expect(markup).toContain('La aclaración de la constancia sigue pendiente');
  });

  it('shows a saved decision as read only without claiming it was sent', () => {
    const saved = { ...searchDecision, decisionPointId: 'mesa1-response-outcome', selectedValue: { outcome: 'REQUEST_ADDITIONAL_SEARCH', targetLevel: 'MESA1' } } as Mesa1Decision;
    const markup = renderToStaticMarkup(<ExperimentalNominaOutputDesk variant={variant} workflow={{ kind: 'SEARCH_IN_PROGRESS', caseState: 'SEARCH_IN_PROGRESS' }} searchDecision={searchDecision} routingDecision={routingDecision} registeredDecision={saved} onRegister={vi.fn()} onReturnToOffice={vi.fn()} />);
    expect(markup).toContain('Actuación incorporada al expediente');
    expect(markup).toContain('No representa respuesta enviada ni notificación realizada');
    expect(markup).not.toContain('Revisar y registrar actuación');
  });
});

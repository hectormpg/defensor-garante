import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { SearchAssessmentTaskProps } from './SearchAssessmentTask';
import { DecisionReviewDialog, type DecisionSummaryItem } from '../../documents/DecisionReviewDialog';
import { NOMINA_FULL_PROCESS_AREA_IDS, NOMINA_FULL_PROCESS_DOCUMENT_AREAS } from '../content/caseVariants/nominaFullProcessPractice';
import { hasSyntheticPrefix, stripSyntheticPrefix } from './documentPresentation';
import './experimentalNominaSearchDesk.css';
import './mesa1DeskChassis.css';

type FindingInterpretation = 'EXPRESS' | 'READING' | 'PENDING';
type DeskView = 'FILE' | 'DOCUMENTS' | 'TOOLS';
interface TemporaryFinding {
  readonly id: string;
  readonly documentId: string;
  readonly quote: string;
  readonly interpretation: FindingInterpretation;
}
interface FocusedFragment {
  readonly documentId: string;
  readonly quote: string;
}
interface SearchMissionProgressInput {
  readonly availableDocumentCount: number;
  readonly openedDocumentCount: number;
  readonly comparedDocuments: boolean;
  readonly findingCount: number;
  readonly decisionReady: boolean;
  readonly registered: boolean;
}
interface SearchMissionStep {
  readonly label: string;
  readonly complete: boolean;
}
type SearchDocument = { readonly documentId: string; readonly title: string; readonly content: string };

export function getSearchMissionProgress(input: SearchMissionProgressInput): {
  readonly completedCount: number;
  readonly steps: readonly SearchMissionStep[];
  readonly nextAction: string;
} {
  const requiredDocumentCount = Math.min(2, input.availableDocumentCount);
  const steps = Object.freeze([
    Object.freeze({ label: 'Consultar constancias', complete: requiredDocumentCount > 0 && input.openedDocumentCount >= requiredDocumentCount }),
    Object.freeze({ label: 'Comparar fuentes', complete: input.comparedDocuments }),
    Object.freeze({ label: 'Organizar hallazgos', complete: input.findingCount > 0 }),
    Object.freeze({ label: 'Preparar actuación', complete: input.decisionReady || input.registered }),
  ]);
  const completedCount = steps.filter(({ complete }) => complete).length;
  const nextAction = input.registered
    ? 'Actuación registrada.'
    : input.availableDocumentCount === 0
      ? 'Revisa el expediente y prepara qué información queda pendiente.'
    : input.openedDocumentCount === 0
      ? 'Abre una constancia turnada.'
      : input.availableDocumentCount > 1 && input.openedDocumentCount === 1
        ? 'Abre la otra constancia.'
        : !input.comparedDocuments
          ? input.availableDocumentCount > 1 ? 'Contrasta las dos constancias.' : 'Contrasta la constancia con la solicitud.'
          : input.findingCount === 0
            ? 'Agrega una cita a hallazgos.'
            : !input.decisionReady
              ? 'Prepara una valoración con las opciones existentes.'
              : 'Revisa el borrador para registrarlo.';
  return Object.freeze({ completedCount, steps, nextAction });
}

interface ExperimentalNominaSearchDeskProps extends SearchAssessmentTaskProps {
  readonly documents: readonly SearchDocument[];
  readonly canRegisterAssessment: boolean;
  readonly canRegisterRecovery: boolean;
  readonly children: readonly [assessment: ReactNode, recovery: ReactNode];
}

export function selectTurnedNominaDocuments(documents: readonly SearchDocument[], selectedAreaIds: readonly string[]): readonly SearchDocument[] {
  const selected = new Set(selectedAreaIds);
  return Object.freeze(documents.filter(({ documentId }) => {
    const areaId = NOMINA_FULL_PROCESS_DOCUMENT_AREAS[documentId];
    return areaId !== undefined && selected.has(areaId);
  }));
}

function fragments(content: string): readonly string[] {
  return Object.freeze(content.split(/\n+/u).flatMap((line) =>
    (line.match(/[^.!?]+[.!?]?/gu) ?? []).map((part) => part.trim()).filter(Boolean),
  ));
}

const interpretationLabels: Readonly<Record<FindingInterpretation, string>> = Object.freeze({
  EXPRESS: 'Hecho expreso en el texto',
  READING: 'Lectura propia',
  PENDING: 'Pendiente de corroborar',
});

export function ExperimentalNominaSearchDesk(props: ExperimentalNominaSearchDeskProps): React.JSX.Element {
  const { variant, draft, submitted, onReturnToOffice } = props;
  const root = useRef<HTMLElement>(null);
  const findingsHeading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement | null>(null);
  const confirmed = useRef(false);
  const skipReviewReturnFocus = useRef(false);
  const [openedDocumentId, setOpenedDocumentId] = useState('@request');
  const [comparisonId, setComparisonId] = useState<string | null>(null);
  const [findings, setFindings] = useState<readonly TemporaryFinding[]>([]);
  const [findingsOpen, setFindingsOpen] = useState(false);
  const [activeView, setActiveView] = useState<DeskView>('FILE');
  const [focusedFragment, setFocusedFragment] = useState<FocusedFragment | null>(null);
  const [focusedPaperId, setFocusedPaperId] = useState<string | null>(null);
  const [visitedDocumentIds, setVisitedDocumentIds] = useState<ReadonlySet<string>>(() => new Set());
  const [lastFiledFindingId, setLastFiledFindingId] = useState<string | null>(null);
  const [lastActionFeedback, setLastActionFeedback] = useState('El expediente está listo. Abre una carpeta turnada para consultar su constancia.');
  const [focusFindingsAfterReviewEdit, setFocusFindingsAfterReviewEdit] = useState(false);
  const [focusDecisionFieldAfterReviewEdit, setFocusDecisionFieldAfterReviewEdit] = useState<number | null>(null);

  const routingValue = props.routingDecision?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined;
  const selectedAreaIds = routingValue?.selectedAreaIds ?? [];
  const accessibleEvidence = selectTurnedNominaDocuments(props.documents, selectedAreaIds);
  const documents: readonly SearchDocument[] = Object.freeze([
    Object.freeze({ documentId: '@request', title: 'Solicitud ficticia original', content: variant.caseDefinition.narrative }),
    ...selectTurnedNominaDocuments(props.documents, selectedAreaIds),
  ]);
  const opened = documents.find(({ documentId }) => documentId === openedDocumentId) ?? documents[0];
  const compared = documents.find(({ documentId }) => documentId === comparisonId && documentId !== openedDocumentId);
  const progress = getSearchMissionProgress({
    availableDocumentCount: accessibleEvidence.length,
    openedDocumentCount: [...visitedDocumentIds].filter((documentId) => documentId !== '@request').length,
    comparedDocuments: Boolean(compared && openedDocumentId !== '@request' && (accessibleEvidence.length === 1 || comparisonId !== '@request')),
    findingCount: findings.length,
    decisionReady: props.canRegisterAssessment,
    registered: submitted === true,
  });
  const areaForDocument = (documentId: string): string => {
    if (documentId === '@request') return 'Solicitud del expediente · material ficticio';
    const areaId = NOMINA_FULL_PROCESS_DOCUMENT_AREAS[documentId];
    return variant.options.areas.find(({ id }) => id === areaId)?.label ?? 'Procedencia no especificada';
  };
  const addFinding = (document: SearchDocument, quote: string): void => {
    const id = `${document.documentId}:${quote}`;
    if (findings.some((item) => item.id === id)) return;
    setFindings((items) => [...items, { id, documentId: document.documentId, quote, interpretation: 'PENDING' }]);
    setFindingsOpen(true);
    setLastFiledFindingId(id);
    setLastActionFeedback(`Cita trasladada a la bandeja desde ${areaForDocument(document.documentId)}.`);
    setActiveView('TOOLS');
  };
  const setInterpretation = (id: string, interpretation: FindingInterpretation): void => {
    setFindings((items) => items.map((item) => item.id === id ? { ...item, interpretation } : item));
    setLastActionFeedback(`Interpretación actualizada: ${interpretationLabels[interpretation]}.`);
  };
  const decisionLabel = (options: readonly { readonly id: string; readonly label: string }[], id: string): string => options.find((option) => option.id === id)?.label ?? 'Pendiente';
  const summary: readonly DecisionSummaryItem[] = [
    { label: 'Valoración elegida', values: draft.assessment ? [decisionLabel(variant.options.searchAssessments, draft.assessment)] : [] },
    { label: 'Brechas señaladas por ti', values: variant.options.searchGaps.filter(({ id }) => draft.searchGapIds.includes(id)).map(({ label }) => label) },
    { label: 'Actuación solicitada', values: draft.requestedAction ? [decisionLabel(variant.options.searchActions, draft.requestedAction)] : [] },
  ];
  const labelForFinding = (finding: TemporaryFinding): string => `${finding.quote} · ${areaForDocument(finding.documentId)} · ${interpretationLabels[finding.interpretation]}`;
  const reviewSummary: readonly DecisionSummaryItem[] = [
    ...summary,
    { label: 'Citas y apuntes temporales (no se guardan en la decisión)', values: findings.map(labelForFinding) },
  ];

  const interceptSubmit = (event: FormEvent<HTMLElement>): void => {
    if (confirmed.current) { confirmed.current = false; return; }
    event.preventDefault();
    event.stopPropagation();
    const target = event.target as HTMLFormElement;
    if (target.dataset.searchOperation !== 'assessment' || !props.canRegisterAssessment) return;
    form.current = target;
    dialog.current?.showModal();
    dialog.current?.focus();
  };
  const editDecision = (index: number): void => {
    skipReviewReturnFocus.current = true;
    dialog.current?.close();
    if (index === 3) {
      setFindingsOpen(true);
      setFocusFindingsAfterReviewEdit(true);
      setActiveView('TOOLS');
      setLastActionFeedback('Revisión abierta en la bandeja para corregir o retirar apuntes temporales.');
      return;
    }
    setFocusDecisionFieldAfterReviewEdit(index);
  };
  const openDocument = (document: SearchDocument): void => {
    setVisitedDocumentIds((visited) => new Set([...visited, document.documentId]));
    setOpenedDocumentId(document.documentId);
    setComparisonId(null);
    setFocusedFragment(null);
    setFocusedPaperId(document.documentId);
    setActiveView('DOCUMENTS');
    setLastActionFeedback(document.documentId === '@request'
      ? 'Solicitud original abierta. Examina su texto y procedencia.'
      : `Constancia abierta: ${document.title}.`);
  };
  const renderDocument = (document: SearchDocument, comparison = false): React.JSX.Element => {
    const cleanBody = stripSyntheticPrefix(document.content);
    const showSyntheticSeal = hasSyntheticPrefix(document.content) || document.documentId === '@request';
    return <article className={`nomina-search__paper ug-paper-sheet${(focusedPaperId ?? openedDocumentId) === document.documentId ? ' is-mobile-focused' : ''}`} key={document.documentId} aria-label={comparison ? 'Documento para comparar' : 'Documento abierto'} data-document-id={document.documentId} data-state={comparison ? 'contrasted' : 'opened'}>
      <span className="ug-paper-sheet__clip" aria-hidden="true" />
      <header className="ug-paper-sheet__header-row">
        <div><span>{areaForDocument(document.documentId)}</span><h2>{document.title}</h2></div>
        {showSyntheticSeal && <span className="ug-paper-sheet__seal">MATERIAL FICTICIO DE PRÁCTICA<span className="sr-only"> · SIN VALIDEZ OFICIAL</span></span>}
      </header>
      <div className="nomina-search__fragments" aria-label="Fragmentos consultables">
        {fragments(cleanBody).map((quote, index) => {
          const focused = focusedFragment?.documentId === document.documentId && focusedFragment.quote === quote;
          const filed = findings.some((finding) => finding.id === `${document.documentId}:${quote}`);
          return <button type="button" className={`nomina-search__fragment${focused ? ' is-focused' : ''}${filed ? ' is-filed' : ''}`} key={`${index}:${quote}`} aria-pressed={focused} aria-label={`Enfocar fragmento: ${quote}`} onClick={() => { setFocusedFragment({ documentId: document.documentId, quote }); setFocusedPaperId(document.documentId); setActiveView('DOCUMENTS'); setLastActionFeedback(`Fragmento enfocado de ${document.title}; revisa la cita y su procedencia.`); }}>
            <span>{quote}</span>{filed && <small>En hallazgos</small>}
          </button>;
        })}
      </div>
    </article>;
  };

  const focusedDocument = focusedFragment && documents.find(({ documentId }) => documentId === focusedFragment.documentId);

  const areaFolders = [
    { id: NOMINA_FULL_PROCESS_AREA_IDS.payments, label: 'Mesa simulada de Liquidación de Pagos' },
    { id: NOMINA_FULL_PROCESS_AREA_IDS.archive, label: 'Archivo auxiliar simulado de Nómina' },
  ];
  useEffect(() => {
    if (activeView === 'TOOLS' && lastFiledFindingId) findingsHeading.current?.focus({ preventScroll: true });
  }, [activeView, lastFiledFindingId]);
  useEffect(() => {
    if (!focusFindingsAfterReviewEdit || activeView !== 'TOOLS') return;
    findingsHeading.current?.focus({ preventScroll: true });
    setFocusFindingsAfterReviewEdit(false);
  }, [activeView, focusFindingsAfterReviewEdit]);
  useEffect(() => {
    if (focusDecisionFieldAfterReviewEdit === null) return;
    const frame = window.requestAnimationFrame(() => {
      const fields = form.current?.querySelectorAll('fieldset');
      const target = fields?.[focusDecisionFieldAfterReviewEdit]?.querySelector<HTMLElement>('button:not(:disabled)');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'center' });
      setFocusDecisionFieldAfterReviewEdit(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusDecisionFieldAfterReviewEdit]);

  return <section ref={root} className="nomina-search" data-testid="experimental-nomina-search-desk" data-point-id="ARCHIVE" aria-label="Investigación documental de Práctica" onSubmitCapture={interceptSubmit}>
    <header className="nomina-search__header">
      <button type="button" className="desk-button desk-button--quiet" onClick={onReturnToOffice}><span aria-hidden="true">← </span>Volver a la oficina</button>
      <div className="nomina-search__title">
        <span className="sr-only">MISIÓN DE PRÁCTICA · NÓMINA</span>
        <h1>Investiga las constancias turnadas</h1>
        <p className="mesa1-task__case-context" data-case-id={variant.caseDefinition.caseId}>Expediente de práctica · Nómina <strong>{variant.caseDefinition.title}</strong></p>
      </div>
      <div className="nomina-search__brand" aria-hidden="true">
        <span className="nomina-search__brand-medal">DG</span>
        <div className="nomina-search__brand-copy"><span>DEFENSOR GARANTE</span><strong>Mesa 1 · Búsqueda</strong></div>
      </div>
    </header>

    <section className="nomina-search__mission" aria-label="Progreso de la misión">
      <div className="nomina-search__mission-top">
        <div className="nomina-search__mission-title">
          <span aria-hidden="true" className="nomina-search__mission-icon">✦</span>
          <div className="nomina-search__mission-copy">
            <span className="nomina-search__eyebrow">{submitted ? 'ACTUACIÓN REGISTRADA · SOLO LECTURA' : 'INVESTIGACIÓN EN CURSO'}</span>
            <h2>{submitted ? 'La búsqueda quedó incorporada al expediente' : 'Contrasta las constancias y organiza lo que dicen'}</h2>
          </div>
        </div>
        <ol aria-label={`${progress.completedCount} de 4 acciones completadas`}>{progress.steps.map((step, index) => <li key={step.label} data-state={step.complete ? 'complete' : index === progress.completedCount ? 'current' : 'waiting'}><span aria-hidden="true">{step.complete ? '✓' : index + 1}</span>{step.label}</li>)}</ol>
      </div>
      <div className="nomina-search__mission-cue">
        <p className="nomina-search__registration-status" role="status" aria-label="Estado del registro" data-state={submitted ? 'registered' : props.canRegisterAssessment ? 'ready' : 'draft'}><strong>Estado del registro</strong>{submitted ? 'Actuación registrada · solo lectura' : props.canRegisterAssessment ? 'Borrador preparado · falta confirmar el registro' : 'Borrador en preparación · todavía sin registrar'}</p>
        <p className="nomina-search__next-action" role="status" aria-label="Siguiente acción"><strong>Siguiente acción</strong>{progress.nextAction}</p>
        <p className="nomina-search__action-feedback" role="status" aria-label="Respuesta de la mesa" aria-live="polite"><strong>Respuesta de la mesa</strong>{lastActionFeedback}</p>
      </div>
    </section>

    <nav className="nomina-search__focus" aria-label="Enfocar zona del escritorio">
      {([['FILE', 'Expediente'], ['DOCUMENTS', `Constancias (${accessibleEvidence.length})`], ['TOOLS', 'Bandeja de hallazgos']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={activeView === id} className={activeView === id ? 'is-active' : ''} onClick={() => { setActiveView(id); setLastActionFeedback(`Zona enfocada: ${label}.`); }}>{label}</button>)}
    </nav>

    <div className="nomina-search__desk" aria-label="Superficie de trabajo documental">
      <div className="nomina-search__left-column">
        <section className={`nomina-search__zone nomina-search__zone--file${activeView === 'FILE' ? ' is-active' : ''}`} aria-label="Expediente y solicitud">
        <div className="nomina-search__dossier">
          <p className="nomina-search__eyebrow">EXPEDIENTE RECIBIDO DESDE TURNADO</p>
          <h2>{variant.caseDefinition.title}</h2>
          <p>Áreas efectivamente turnadas</p>
          <ul>{variant.options.areas.filter(({ id }) => selectedAreaIds.includes(id)).map(({ id, label }) => <li key={id}>{label}</li>)}</ul>
          {selectedAreaIds.length === 0 && <p role="status">No hay áreas registradas en Turnado para este expediente.</p>}
          <button type="button" className="desk-tool" aria-pressed={openedDocumentId === '@request'} onClick={() => openDocument(documents[0])}>Abrir solicitud original</button>
          <details><summary>Decisiones previas del expediente</summary><h3>Recepción registrada</h3><ul>{variant.requestedInformationOptions.filter(({ id }) => {
            const value = props.receptionDecision?.selectedValue as { readonly requestedInformationIds?: readonly string[] } | undefined;
            return value?.requestedInformationIds?.includes(id);
          }).map(({ id, label }) => <li key={id}>{label}</li>)}</ul><h3>Turnado registrado</h3><ul>{variant.options.areas.filter(({ id }) => selectedAreaIds.includes(id)).map(({ id, label }) => <li key={id}>{label}</li>)}</ul></details>
        </div>
      </section>

      <section className={`nomina-search__zone nomina-search__zone--documents${activeView === 'DOCUMENTS' ? ' is-active' : ''}`} aria-label="Carpetas y documentos para comparar">
        <div className="nomina-search__folders" aria-label="Carpetas por área turnada">
          {areaFolders.map((area) => {
            const selected = selectedAreaIds.includes(area.id);
            const document = accessibleEvidence.find(({ documentId }) => NOMINA_FULL_PROCESS_DOCUMENT_AREAS[documentId] === area.id);
            const state = !selected ? 'sealed' : !document ? 'empty' : comparisonId === document.documentId ? 'contrasted' : openedDocumentId === document.documentId ? 'opened' : 'available';
            return <article className={`nomina-search__folder${selected ? ' is-turned' : ' is-sealed'}${state === 'opened' ? ' is-opened' : ''}${state === 'contrasted' ? ' is-contrasted' : ''}`} key={area.id} data-state={state}>
              <span aria-hidden="true" className="nomina-search__folder-tab">CARPETA DE ÁREA</span>
              <h3>{area.label}</h3>
              {!selected ? <p>No se turnó esta carpeta. No indica si existen otros documentos.</p> : document ? <>
                <span className="nomina-search__folder-state">{state === 'opened' ? 'EN CONSULTA' : state === 'contrasted' ? 'EN CONTRASTE' : 'LISTA PARA EXAMINAR'}</span>
                <p>Constancia incorporada al expediente por el turno registrado.</p>
                <button type="button" className="desk-tool" aria-pressed={openedDocumentId === document.documentId} onClick={() => openDocument(document)}>Abrir constancia</button>
                <button type="button" className="desk-tool desk-tool--quiet" disabled={openedDocumentId === document.documentId} aria-pressed={comparisonId === document.documentId} onClick={() => { setVisitedDocumentIds((visited) => new Set([...visited, document.documentId])); setComparisonId(document.documentId); setActiveView('DOCUMENTS'); setLastActionFeedback(`Constancia añadida al contraste: ${document.title}.`); }}>Comparar constancia</button>
              </> : <p>No se incorporó constancia de esta carpeta al expediente de búsqueda.</p>}
            </article>;
          })}
        </div>
        <section className="nomina-search__comparison" aria-label="Mesa de comparación documental">
          <div className="nomina-search__compare-tools"><h2>Comparar constancias</h2><label htmlFor="nomina-search-compare">Documento de contraste</label><select id="nomina-search-compare" value={comparisonId ?? ''} onChange={(event) => {
            const nextComparisonId = event.target.value || null;
            setComparisonId(nextComparisonId);
            setFocusedPaperId((focusedId) => focusedId === openedDocumentId || focusedId === nextComparisonId ? focusedId : openedDocumentId);
            setActiveView('DOCUMENTS');
            const nextComparison = documents.find(({ documentId }) => documentId === nextComparisonId);
            setLastActionFeedback(nextComparison
              ? `Constancia añadida al contraste: ${nextComparison.title}.`
              : 'Contraste retirado. La constancia abierta permanece disponible.');
          }}>
            <option value="">Sin segundo documento</option>{documents.filter(({ documentId }) => documentId !== openedDocumentId).map(({ documentId, title }) => <option key={documentId} value={documentId}>{title}</option>)}
          </select><p>Las carpetas muestran solo constancias de áreas turnadas. Un espacio sin constancia no acredita inexistencia de información.</p></div>
          <nav className="nomina-search__paper-focus" aria-label="Enfocar constancia">
            {[opened, compared].filter((document): document is SearchDocument => Boolean(document)).map((document, index) => <button key={document.documentId} type="button" aria-pressed={(focusedPaperId ?? openedDocumentId) === document.documentId} onClick={() => setFocusedPaperId(document.documentId)}>Constancia {index + 1}<span>{document.title}</span></button>)}
          </nav>
          <div className="nomina-search__papers">{opened && renderDocument(opened)}{compared && renderDocument(compared, true)}</div>
          {focusedFragment && focusedDocument && !submitted && <div className="nomina-search__contextual-tool" role="group" aria-label="Acción sobre el fragmento enfocado">
            <div><strong>Fragmento enfocado</strong><span>{focusedDocument.title} · {areaForDocument(focusedFragment.documentId)}</span></div>
            <button type="button" className="desk-tool" disabled={findings.some(({ id }) => id === `${focusedFragment.documentId}:${focusedFragment.quote}`)} onClick={() => addFinding(focusedDocument, focusedFragment.quote)}>{findings.some(({ id }) => id === `${focusedFragment.documentId}:${focusedFragment.quote}`) ? 'Cita incorporada a hallazgos' : 'Incorporar fragmento a hallazgos'}</button>
          </div>}
        </section>
        </section>
      </div>

      <section className={`nomina-search__zone nomina-search__zone--tools${activeView === 'TOOLS' ? ' is-active' : ''}`} aria-label="Hallazgos temporales y herramientas de decisión">
        <details
          className="nomina-search__findings nomina-search__findings-accordion"
          open={findingsOpen}
          onToggle={(event) => setFindingsOpen(event.currentTarget.open)}
        >
          <summary className="nomina-search__findings-summary">
            <span className="nomina-search__findings-summary-copy">
              <strong>Apuntes de lectura · {findings.length} {findings.length === 1 ? 'fijado' : 'fijados'}</strong>
              <small>Apuntes temporales · no forman parte del registro</small>
            </span>
            <span className="nomina-search__findings-chevron" aria-hidden="true">{findingsOpen ? '▴' : '▾'}</span>
          </summary>
          <div className="nomina-search__findings-body">
            <div><p className="nomina-search__eyebrow">BANDEJA FÍSICA</p><h2 ref={findingsHeading} tabIndex={-1}>Hallazgos provisionales</h2><p>Fija citas desde los documentos y clasifica tu lectura. Estas notas son temporales; el registro guarda únicamente tus tres decisiones.</p></div>
            {findings.length === 0 ? <div className="nomina-search__empty"><p>La bandeja está vacía. Fija un fragmento para crear un hallazgo.</p><dl><div><dt>Cita original</dt><dd>Texto exacto del documento</dd></div><div><dt>Procedencia</dt><dd>Solicitud o carpeta turnada</dd></div><div><dt>Interpretación del jugador</dt><dd>Hecho expreso, lectura propia o pendiente</dd></div></dl></div> : <ul>{findings.map((finding) => <li className={finding.id === lastFiledFindingId ? 'is-recent' : ''} key={finding.id}>
              <blockquote><span>Cita original</span>“{finding.quote}”</blockquote>
              <p><strong>Procedencia:</strong> {areaForDocument(finding.documentId)}</p>
              <fieldset disabled={submitted}><legend>Interpretación del jugador</legend>{(Object.entries(interpretationLabels) as [FindingInterpretation, string][]).map(([id, label]) => <button key={id} type="button" className={finding.interpretation === id ? 'is-selected' : ''} aria-pressed={finding.interpretation === id} onClick={() => setInterpretation(finding.id, id)}>{label}</button>)}</fieldset>
              {!submitted && <button type="button" className="desk-tool desk-tool--quiet" aria-label="Retirar cita del borrador" onClick={() => { setFindings((items) => items.filter(({ id }) => id !== finding.id)); setLastFiledFindingId(null); setLastActionFeedback('Cita retirada de la bandeja. El texto original permanece en la constancia.'); }}>Retirar de la bandeja</button>}
            </li>)}</ul>}
          </div>
        </details>
        <section className="nomina-search__decision" aria-label="Preparar decisión de búsqueda">
          {submitted ? <><h2>Actuación de Búsqueda registrada</h2><p role="status">Solo lectura. Tu valoración quedó asentada en el expediente de práctica.</p><dl>{summary.map(({ label, values }) => <div key={label}><dt>{label}</dt><dd>{values.join('; ') || 'Pendiente'}</dd></div>)}</dl></> : <><h2>Bandeja de actuación</h2><p>Valora los textos consultados y elige la actuación que registras.</p>{props.children[0]}</>}
          {props.children[1]}
        </section>
      </section>
    </div>

    {submitted && <section className="nomina-search__receipt" tabIndex={-1}><span className="nomina-search__seal" aria-hidden="true">REGISTRADO</span><h2>La actuación quedó incorporada al expediente</h2><p>La decisión registrada es de solo lectura. Si preparas otra valoración, se añadirá como una actuación nueva.</p></section>}
    {submitted && (
      <div className="mesa1-desk-continue-bar" role="region" aria-label="Continuar expediente">
        <div className="mesa1-desk-continue-bar__copy">
          <strong>Búsqueda registrada en el expediente</strong>
          <span>Siguiente estación disponible: Salida y notificación</span>
        </div>
        <button type="button" className="mesa1-desk-continue-bar__cta" onClick={onReturnToOffice}>
          Continuar a Salida <span aria-hidden="true">→</span>
        </button>
      </div>
    )}
    <p className="nomina-search__integrity">Todo el material de esta misión y sus áreas es ficticio. No acredita competencia, publicación, custodia ni una conclusión jurídica.</p>
    <DecisionReviewDialog dialogRef={dialog} titleId="nomina-search-review-title" summary={reviewSummary} editNames={['valoración', 'brechas', 'actuación', 'citas']} introduction="Revisa tu borrador de valoración antes de registrarlo en el expediente." notice="Al confirmar, tu valoración quedará asentada en el expediente de práctica. Las citas e interpretaciones de la bandeja no se guardan en la decisión." onEdit={editDecision} onClose={() => { if (skipReviewReturnFocus.current) { skipReviewReturnFocus.current = false; return; } form.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus(); }} onConfirm={() => {
      if (!props.canRegisterAssessment) return;
      confirmed.current = true;
      dialog.current?.close();
      form.current?.requestSubmit();
    }} />
  </section>;
}

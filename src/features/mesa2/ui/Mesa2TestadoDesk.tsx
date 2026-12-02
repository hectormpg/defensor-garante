import { useState } from 'react';
import {
  MAX_RESERVATION_EXTENSION_YEARS,
  MAX_RESERVATION_INITIAL_YEARS,
  type PlayerRedactionMark,
  type RedactionEvaluationResult,
} from '../domain/redactionEngine';
import type {
  CleanDocumentField,
  CleanDocumentRenderModel,
  DocumentFieldSection,
  RedactionMarkerType,
} from '../domain/semanticRegion';
import type { Mesa1ToMesa2Handoff } from '../domain/longitudinalCase';
import './mesa2Desk.css';

export interface Mesa2TestadoDeskProps {
  readonly expedienteFolio: string;
  readonly requestNarrative: string;
  readonly cleanDocument: CleanDocumentRenderModel;
  readonly sectionHeadings?: Readonly<Partial<Record<DocumentFieldSection, string>>>;
  readonly mesa1Handoff: Mesa1ToMesa2Handoff;
  readonly marks: readonly PlayerRedactionMark[];
  readonly evaluationResult: RedactionEvaluationResult | null;
  readonly locked: boolean;
  readonly onMarksChange: (marks: readonly PlayerRedactionMark[]) => void;
  readonly onConfirmRedactions: () => void;
  readonly onContinueToComite: () => void;
  readonly onReturnHome: () => void;
}

export function Mesa2TestadoDesk({
  expedienteFolio,
  requestNarrative,
  cleanDocument,
  sectionHeadings,
  mesa1Handoff,
  marks,
  evaluationResult,
  locked,
  onMarksChange,
  onConfirmRedactions,
  onContinueToComite,
  onReturnHome,
}: Mesa2TestadoDeskProps): React.JSX.Element {
  const [activeMarker, setActiveMarker] = useState<RedactionMarkerType>('BLACK_CONFIDENTIAL');
  const [reservationYears, setReservationYears] = useState<number>(3);
  const [extensionYears, setExtensionYears] = useState<number>(0);

  const markMap = new Map<string, PlayerRedactionMark>(marks.map((item) => [item.fieldId, item]));

  const toggleFieldMark = (field: CleanDocumentField): void => {
    if (locked) return;
    const existing = markMap.get(field.fieldId);
    if (existing && existing.markerType === activeMarker) {
      onMarksChange(marks.filter((item) => item.fieldId !== field.fieldId));
      return;
    }

    const nextMark: PlayerRedactionMark =
      activeMarker === 'BLACK_CONFIDENTIAL'
        ? {
            fieldId: field.fieldId,
            markerType: 'BLACK_CONFIDENTIAL',
            tag: '[CONFIDENCIAL]',
          }
        : {
            fieldId: field.fieldId,
            markerType: 'AMBER_RESERVED',
            tag: '[RESERVADA]',
            reservationYears,
            extensionYears,
          };

    onMarksChange([...marks.filter((item) => item.fieldId !== field.fieldId), nextMark]);
  };

  const renderFieldCell = (field: CleanDocumentField): React.JSX.Element => {
    const mark = markMap.get(field.fieldId);
    const markClass =
      mark?.markerType === 'BLACK_CONFIDENTIAL'
        ? ' mesa2-field-btn--black'
        : mark?.markerType === 'AMBER_RESERVED'
          ? ' mesa2-field-btn--amber'
          : '';
    const displayValue = !mark
      ? field.value
      : mark.markerType === 'BLACK_CONFIDENTIAL'
        ? `[TESTADO: ${field.label} · Confidencial]`
        : `[TESTADO: ${field.label} · Reservada (${mark.reservationYears ?? 0} años${mark.extensionYears ? ` + ${mark.extensionYears} prórroga` : ''})]`;

    return (
      <div className="mesa2-cell" key={field.fieldId}>
        <span className="mesa2-cell__label">{field.label}</span>
        <button
          type="button"
          className={`mesa2-field-btn${markClass}`}
          data-field-id={field.fieldId}
          data-mark-state={mark ? mark.markerType : 'UNMARKED'}
          aria-pressed={Boolean(mark)}
          disabled={locked}
          onClick={() => toggleFieldMark(field)}
        >
          {displayValue}
        </button>
      </div>
    );
  };

  const sections: readonly { readonly id: CleanDocumentField['section']; readonly heading: string }[] = [
    { id: 'PERSON', heading: sectionHeadings?.PERSON ?? 'Datos de la persona servidora pública' },
    { id: 'PAY', heading: sectionHeadings?.PAY ?? 'Percepciones y deducciones' },
    { id: 'TOTAL', heading: sectionHeadings?.TOTAL ?? 'Percepción neta' },
    { id: 'SIGNATURE', heading: sectionHeadings?.SIGNATURE ?? 'Validación documental' },
  ];

  const blackCount = marks.filter((item) => item.markerType === 'BLACK_CONFIDENTIAL').length;
  const amberCount = marks.filter((item) => item.markerType === 'AMBER_RESERVED').length;

  return (
    <section className="mesa2-desk" data-testid="mesa2-testado-desk" aria-label="Mesa 2 · Análisis documental y Testado">
      <header className="mesa2-header">
        <div className="mesa2-brand">
          <span aria-hidden="true">DG</span>
          <div>
            DEFENSOR GARANTE
            <strong>Mesa 2 · Testado UG</strong>
          </div>
        </div>
        <div>
          <h1>Análisis documental y Versión Pública</h1>
          <p className="mesa2-header__sub">
            Expediente <strong>{expedienteFolio}</strong> · Origen:{' '}
            {mesa1Handoff.origin === 'MESA1_CONTINUITY'
              ? `Continuidad Mesa 1 (${mesa1Handoff.sourceCaseId})`
              : expedienteFolio === 'UG-2026-0142'
                ? 'Caso Piloto Longitudinal UG'
                : 'Banco de Expedientes UG'}
          </p>
        </div>
        <div className="mesa2-header__actions">
          <button type="button" className="mesa2-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <p className="mesa2-mission">
        <strong>Solicitud ({expedienteFolio}):</strong> {requestNarrative} Selecciona un plumón y testea sobre el
        documento limpio únicamente la información procedente.
      </p>

      <nav className="mesa2-toolbar" aria-label="Herramientas de testado Mesa 2">
        <div className="mesa2-toolbar__group">
          <button
            type="button"
            className="mesa2-marker-btn is-black"
            aria-pressed={activeMarker === 'BLACK_CONFIDENTIAL'}
            disabled={locked}
            onClick={() => setActiveMarker('BLACK_CONFIDENTIAL')}
          >
            <span className="mesa2-swatch mesa2-swatch--black" aria-hidden="true" />
            Plumón Negro · Confidencial (sin temporalidad)
          </button>
          <button
            type="button"
            className="mesa2-marker-btn is-amber"
            aria-pressed={activeMarker === 'AMBER_RESERVED'}
            disabled={locked}
            onClick={() => setActiveMarker('AMBER_RESERVED')}
          >
            <span className="mesa2-swatch mesa2-swatch--amber" aria-hidden="true" />
            Plumón Ámbar · Reservada (máx. {MAX_RESERVATION_INITIAL_YEARS} + {MAX_RESERVATION_EXTENSION_YEARS} años)
          </button>

          {activeMarker === 'AMBER_RESERVED' && !locked && (
            <div className="mesa2-term-controls" aria-label="Temporalidad de reserva">
              <label>
                Plazo (años):{' '}
                <select
                  aria-label="Años de reserva"
                  value={reservationYears}
                  onChange={(event) => setReservationYears(Number(event.currentTarget.value))}
                >
                  {[1, 2, 3, 4, 5].map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Prórroga:{' '}
                <select
                  aria-label="Años de prórroga"
                  value={extensionYears}
                  onChange={(event) => setExtensionYears(Number(event.currentTarget.value))}
                >
                  {[0, 1, 2, 3, 4, 5].map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <div className="mesa2-toolbar__group">
          <button
            type="button"
            className="mesa2-btn-quiet"
            disabled={locked || marks.length === 0}
            onClick={() => onMarksChange([])}
          >
            Limpiar marcas
          </button>
          {!locked ? (
            <button type="button" className="mesa2-btn-gold" onClick={onConfirmRedactions}>
              Confirmar versión pública
            </button>
          ) : (
            <button type="button" className="mesa2-btn-gold" onClick={onContinueToComite}>
              Ir a Sesión del Comité UG →
            </button>
          )}
        </div>
      </nav>

      <div className="mesa2-workspace">
        <article
          className="mesa2-payroll-sheet"
          data-testid="mesa2-clean-document"
          aria-label={`${cleanDocument.title} limpio para testado`}
        >
          <header className="mesa2-payroll-sheet__header">
            <div>
              <span className="mesa2-payroll-sheet__wordmark">{cleanDocument.institution}</span>
              <span>{cleanDocument.department}</span>
              <h2>{cleanDocument.title}</h2>
              <p>{cleanDocument.subtitle}</p>
            </div>
            <div className="mesa2-payroll-sheet__folio">
              <strong>{cleanDocument.folio}</strong>
              <div>{cleanDocument.period}</div>
              <div>Régimen: {cleanDocument.regime}</div>
            </div>
          </header>

          {sections.map((section) => {
            const sectionFields = cleanDocument.fields.filter((field) => field.section === section.id);
            if (!sectionFields.length) return null;
            return (
              <section className="mesa2-section" key={section.id}>
                <h3>{section.heading}</h3>
                <div className="mesa2-grid">{sectionFields.map(renderFieldCell)}</div>
              </section>
            );
          })}
        </article>

        <aside className="mesa2-tray" aria-label="Dictamen y bandeja de testado">
          {locked && (
            <div className="mesa2-stamp" data-testid="mesa2-redaction-stamp" aria-hidden="true">
              <span>VERSIÓN PÚBLICA</span>
              <strong>REGISTRADA</strong>
              <small>Solo lectura</small>
            </div>
          )}

          <h2>{locked ? 'Dictamen determinista de Testado' : 'Bandeja de versión pública'}</h2>
          <p>
            {locked
              ? 'La versión pública quedó congelada. Este dictamen y sus errores exactos permanecen en el expediente para Mesa 3.'
              : `Plumón Negro: ${blackCount} marcas · Plumón Ámbar: ${amberCount} marcas (${cleanDocument.fields.length} regiones en documento).`}
          </p>

          {!locked && (
            <ul className="mesa2-list" aria-label="Marcas aplicadas en borrador">
              {marks.length === 0 ? (
                <li>
                  <span>Aún no has marcado campos. Selecciona cualquier campo del documento para ocultarlo o conservarlo público.</span>
                </li>
              ) : (
                marks.map((mark) => {
                  const label = cleanDocument.fields.find((f) => f.fieldId === mark.fieldId)?.label ?? mark.fieldId;
                  return (
                    <li key={mark.fieldId}>
                      <div>
                        <strong>{label}</strong>
                        <div>
                          {mark.markerType === 'BLACK_CONFIDENTIAL'
                            ? 'Confidencial · sin temporalidad'
                            : `Reservada · ${mark.reservationYears ?? 0} años + ${mark.extensionYears ?? 0} prórroga`}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="mesa2-btn-quiet"
                        onClick={() => onMarksChange(marks.filter((item) => item.fieldId !== mark.fieldId))}
                      >
                        Retirar
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          )}

          {evaluationResult && (
            <div data-testid="mesa2-redaction-verdict" className="mesa2-panel">
              <div className="mesa2-metrics">
                <div className="mesa2-metric">
                  <span>Aciertos / Precisión</span>
                  <strong>
                    {evaluationResult.hits}/{evaluationResult.totalRegions} ({evaluationResult.accuracyPercent}%)
                  </strong>
                </div>
                <div className="mesa2-metric">
                  <span>Puntaje determinista</span>
                  <strong>{evaluationResult.score}/100</strong>
                </div>
                <div className="mesa2-metric">
                  <span>Subtestado (fuga datos personales)</span>
                  <strong data-testid="mesa2-under-redactions">{evaluationResult.underRedactions}</strong>
                </div>
                <div className="mesa2-metric">
                  <span>Sobretestado (oculta obligación pública)</span>
                  <strong data-testid="mesa2-over-redactions">{evaluationResult.overRedactions}</strong>
                </div>
              </div>

              {(evaluationResult.markerMismatches > 0 || evaluationResult.invalidTemporalityCount > 0) && (
                <p>
                  <strong>Plumón / temporalidad incorrecta:</strong>{' '}
                  {evaluationResult.markerMismatches + evaluationResult.invalidTemporalityCount}
                </p>
              )}

              <ul className="mesa2-list" aria-label="Detalle jurídico por región">
                {evaluationResult.findings.map((finding) => {
                  const isOk = finding.kind === 'HIT_PROTECTED' || finding.kind === 'HIT_PUBLIC_KEPT';
                  return (
                    <li key={finding.regionId} className={isOk ? 'is-ok' : 'is-error'}>
                      <div>
                        <strong>{finding.label}</strong>
                        <div>{finding.detail}</div>
                        <small>{finding.legalBasis}</small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

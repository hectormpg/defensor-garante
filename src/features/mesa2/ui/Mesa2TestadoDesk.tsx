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
import { getProceduralClockForCaseStage } from '../../shared/domain/proceduralClock';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { ProceduralClock } from '../../shared/ui/ProceduralClock';
import { HourglassIcon, LockIcon } from '../../shared/ui/UgIcons';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import './mesa2Desk.css';

export interface Mesa2TestadoDeskProps {
  readonly expedienteFolio: string;
  readonly requestNarrative?: string;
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
  const fieldById = new Map<string, CleanDocumentField>(
    cleanDocument.fields.map((field) => [field.fieldId, field]),
  );
  const isUGPayrollReceipt = cleanDocument.documentId === 'UG-2026-0142-PAYROLL-V1';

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

  const renderFieldButton = (field: CleanDocumentField, extraClass = ''): React.JSX.Element => {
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
      <button
        type="button"
        className={`mesa2-field-btn${extraClass ? ` ${extraClass}` : ''}${markClass}`}
        data-field-id={field.fieldId}
        data-mark-state={mark ? mark.markerType : 'UNMARKED'}
        aria-pressed={Boolean(mark)}
        disabled={locked}
        onClick={() => toggleFieldMark(field)}
      >
        {displayValue}
      </button>
    );
  };

  const renderFieldCell = (field: CleanDocumentField): React.JSX.Element => (
    <div className="mesa2-cell" key={field.fieldId}>
      <span className="mesa2-cell__label">{field.label}</span>
      {renderFieldButton(field)}
    </div>
  );

  const renderReceiptFieldButton = (fieldId: string, extraClass = ''): React.JSX.Element | null => {
    const field = fieldById.get(fieldId);
    return field ? renderFieldButton(field, extraClass) : null;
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
              ? `Recibido de Mesa 1 (${mesa1Handoff.sourceCaseId})`
              : expedienteFolio === 'UG-2026-0142'
                ? 'Expediente UG-2026-0142'
                : 'Banco de Expedientes UG'}
            <HelpTooltip {...UG_HELP_GLOSSARY.TESTADO} />
          </p>
        </div>
        <div className="mesa2-header__actions">
          <button type="button" className="mesa2-btn-quiet" onClick={onReturnHome}>
            Volver al inicio
          </button>
        </div>
      </header>

      <ProceduralClock
        data={getProceduralClockForCaseStage({
          folio: expedienteFolio,
          stageKey: 'RESPUESTA_5_DIAS',
        })}
        contextNote="Plazo de respuesta PNT"
      />

      <section className="mesa2-panel" data-testid="mesa2-mesa1-antecedents" aria-label="Antecedentes de Mesa 1">
        <strong>Antecedentes remitidos desde Mesa 1 · {mesa1Handoff.receptionFolio ?? mesa1Handoff.sourceCaseId}</strong>
        <p style={{ margin: '0.25rem 0 0' }}>
          <strong>Unidades turnadas:</strong>{' '}
          {mesa1Handoff.routingAreaIds.length > 0 ? mesa1Handoff.routingAreaIds.join(', ') : 'Turnado institucional UG'}
          {' · '}
          <strong>Búsqueda:</strong> {mesa1Handoff.searchOutcome}
          {mesa1Handoff.outputLabel ? ` · Salida: ${mesa1Handoff.outputLabel}` : ''}
          {mesa1Handoff.verdictLabel ? ` · ${mesa1Handoff.verdictLabel}` : ''}
        </p>
      </section>

      <p className="mesa2-mission-brief">
        Consulta el correo de solicitud (botón inferior derecho), elige un plumón y marca solo los datos que deban protegerse.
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
            <LockIcon />
            <span>Plumón Negro · Confidencial</span>
          </button>
          <button
            type="button"
            className="mesa2-marker-btn is-amber"
            aria-pressed={activeMarker === 'AMBER_RESERVED'}
            disabled={locked}
            onClick={() => setActiveMarker('AMBER_RESERVED')}
          >
            <span className="mesa2-swatch mesa2-swatch--amber" aria-hidden="true" />
            <HourglassIcon />
            <span>Plumón Ámbar · Reservada (máx. {MAX_RESERVATION_INITIAL_YEARS}+{MAX_RESERVATION_EXTENSION_YEARS} a.)</span>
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
          className={`mesa2-payroll-sheet${isUGPayrollReceipt ? ' mesa2-payroll-sheet--ug-receipt' : ''}`}
          data-testid="mesa2-clean-document"
          aria-label={`${cleanDocument.title} limpio para testado`}
        >
          {isUGPayrollReceipt ? (
            <div className="ug-receipt">
              <header className="ug-receipt__banner">
                <div className="ug-receipt__brand">
                  <span className="ug-receipt__crest" aria-hidden="true">UG</span>
                  <div>
                    <span className="ug-receipt__institution">UNIVERSIDAD DE GUANAJUATO · RECIBO DE PAGO</span>
                    <h2>{cleanDocument.department}</h2>
                  </div>
                </div>
                <div className="ug-receipt__num">
                  <span>No.</span>
                  <strong>{cleanDocument.folio}</strong>
                </div>
              </header>

              <div className="ug-receipt__meta-grid">
                <div className="ug-receipt__box ug-receipt__box--wide">
                  <span className="ug-receipt__label">NOMBRE DE EMPLEADO</span>
                  {renderReceiptFieldButton('nom_nombre')}
                </div>
                <div className="ug-receipt__box">
                  <span className="ug-receipt__label">
                    No. DE EMPLEADO (NUE)
                    <HelpTooltip {...UG_HELP_GLOSSARY.NUE} />
                  </span>
                  {renderReceiptFieldButton('nom_empleado')}
                </div>
                <div className="ug-receipt__box">
                  <span className="ug-receipt__label">R.F.C</span>
                  {renderReceiptFieldButton('nom_rfc')}
                </div>
                <div className="ug-receipt__box">
                  <span className="ug-receipt__label">C.U.R.P.</span>
                  {renderReceiptFieldButton('nom_curp')}
                </div>
                <div className="ug-receipt__box ug-receipt__box--wide">
                  <span className="ug-receipt__label">PUESTO / CARGO</span>
                  {renderReceiptFieldButton('nom_cargo')}
                </div>
                <div className="ug-receipt__box">
                  <span className="ug-receipt__label">PERIODO DE PAGO</span>
                  <div className="ug-receipt__static">2.ª quincena · mayo 2026</div>
                </div>
                <div className="ug-receipt__box">
                  <span className="ug-receipt__label">LUGAR DE PAGO</span>
                  <div className="ug-receipt__static">Guanajuato, Gto. · Edificio Central</div>
                </div>
                <div className="ug-receipt__box ug-receipt__box--wide">
                  <span className="ug-receipt__label">TIPO DE PAGO · ABONO A CUENTA BANCARIA</span>
                  {renderReceiptFieldButton('nom_cuenta')}
                </div>
              </div>

              <div className="ug-receipt__columns">
                <section className="ug-receipt__ledger" aria-label="Percepciones">
                  <h3>PERCEPCIONES</h3>
                  <table className="ug-receipt__table">
                    <thead>
                      <tr>
                        <th scope="col">Clave</th>
                        <th scope="col">Descripción</th>
                        <th scope="col" className="is-right">Importe</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>001</td>
                        <td>Sueldo base</td>
                        <td>{renderReceiptFieldButton('nom_sueldo', 'mesa2-field-btn--amount')}</td>
                      </tr>
                      <tr>
                        <td>002</td>
                        <td>Compensación garantizada</td>
                        <td>{renderReceiptFieldButton('nom_compensacion', 'mesa2-field-btn--amount')}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                <section className="ug-receipt__ledger" aria-label="Deducciones">
                  <h3>DEDUCCIONES</h3>
                  <table className="ug-receipt__table">
                    <thead>
                      <tr>
                        <th scope="col">Clave</th>
                        <th scope="col">Descripción</th>
                        <th scope="col" className="is-right">Importe</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>101</td>
                        <td>Impuesto Sobre la Renta (ISR)</td>
                        <td>{renderReceiptFieldButton('nom_isr', 'mesa2-field-btn--amount')}</td>
                      </tr>
                      <tr>
                        <td>204</td>
                        <td>Préstamo personal</td>
                        <td>{renderReceiptFieldButton('nom_prestamo', 'mesa2-field-btn--amount')}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>
              </div>

              <div className="ug-receipt__totals-row">
                <div className="ug-receipt__total-item">
                  <span>PERCEPCIONES</span>
                  <strong>$40,800.00</strong>
                </div>
                <div className="ug-receipt__total-item">
                  <span>DEDUCCIONES</span>
                  <strong>-$11,350.00</strong>
                </div>
                <div className="ug-receipt__total-item ug-receipt__total-item--net">
                  <span>NETO A PAGAR</span>
                  {renderReceiptFieldButton('nom_neto', 'mesa2-field-btn--amount')}
                </div>
              </div>

              <div className="ug-receipt__signature">
                <span className="ug-receipt__label">RECIBÍ DE CONFORMIDAD · FIRMA</span>
                {renderReceiptFieldButton('nom_firma')}
              </div>
            </div>
          ) : (
            <>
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
            </>
          )}

          {locked && (
            <footer className="ug-receipt__references" data-testid="mesa2-redaction-references">
              <h3>REFERENCIAS DE TESTADO - PÁG. 1</h3>
              {marks.length === 0 ? (
                <p className="ug-receipt__references-empty">
                  Sin testados aplicados · Entrega íntegra de información pública.
                </p>
              ) : (
                <table className="ug-receipt__ref-table" aria-label="Referencias de testado aplicadas">
                  <thead>
                    <tr>
                      <th scope="col">Núm.</th>
                      <th scope="col">Dato testado</th>
                      <th scope="col">Clasificación</th>
                      <th scope="col">Fundamento legal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map((mark, index) => {
                      const label = fieldById.get(mark.fieldId)?.label ?? mark.fieldId;
                      const isConfidential = mark.markerType === 'BLACK_CONFIDENTIAL';
                      return (
                        <tr key={mark.fieldId}>
                          <td>{index + 1}</td>
                          <td>{label}</td>
                          <td>
                            {isConfidential
                              ? 'Confidencial (sin temporalidad)'
                              : `Reservada (${mark.reservationYears ?? 0} años${mark.extensionYears ? ` + ${mark.extensionYears} prórroga` : ''})`}
                          </td>
                          <td>
                            {isConfidential
                              ? 'Art. 111 Fracc. I LTAIPEG, Art. 3 Fracc. VII LPDPPSOEG, Lin. 38 LGCDIVP'
                              : 'Art. 113 LTAIPEG y Prueba de Daño aplicable'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </footer>
          )}
        </article>

        <aside className="mesa2-tray" aria-label="Dictamen y bandeja de testado">
          {locked && (
            <div className="mesa2-stamp" data-testid="mesa2-redaction-stamp" aria-hidden="true">
              <span>VERSIÓN PÚBLICA</span>
              <strong>REGISTRADA</strong>
              <small>Solo lectura</small>
            </div>
          )}

          <h2>{locked ? 'Resultado de tu versión pública' : 'Bandeja de versión pública'}</h2>
          <p>
            {locked
              ? 'La versión pública quedó registrada y sus marcas pasan a la siguiente etapa.'
              : `Plumón Negro: ${blackCount} marcas · Plumón Ámbar: ${amberCount} marcas (${cleanDocument.fields.length} campos en documento).`}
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
                  <span>Calificación</span>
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

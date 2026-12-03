import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  buildCertificateVerificationUrl,
  encodeQrMatrix,
  qrMatrixToSvgPath,
} from '../domain/qrCodeSvg';
import {
  UG_AUTHORITY_SHORT_NAME,
  UG_AUTHORITY_URL,
  type CertificateEligibilityEvaluation,
  type EnlaceTrainingProfile,
} from '../domain/trainingProfile';
import { ScaleIcon } from '../../shared/ui/UgIcons';
import './constanciaModal.css';

export interface ConstanciaModalProps {
  readonly profile: EnlaceTrainingProfile | null;
  readonly eligibility: CertificateEligibilityEvaluation;
  readonly issuedAt?: Date;
  readonly onClose: () => void;
}

function formatSpanishDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function ConstanciaModal({
  profile,
  eligibility,
  issuedAt = new Date(),
  onClose,
}: ConstanciaModalProps): React.JSX.Element {
  const [customBgAvailable, setCustomBgAvailable] = useState<boolean>(true);
  const customBgUrl = `${import.meta.env.BASE_URL}assets/constancia-ug-bg.png`;
  const formattedDate = formatSpanishDate(issuedAt);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const holderName = profile?.fullName ?? 'Enlace de Transparencia (Vista previa)';
  const holderArea = profile?.areaOrDivision ?? 'Área Universitaria pendiente de registro';

  const verificationUrl = useMemo(
    () => buildCertificateVerificationUrl(eligibility.certificateFolio),
    [eligibility.certificateFolio],
  );
  const qrSvg = useMemo(
    () => qrMatrixToSvgPath(encodeQrMatrix(verificationUrl)),
    [verificationUrl],
  );

  const handlePrint = (): void => {
    if (!eligibility.eligible) return;
    window.print();
  };

  const renderSheet = (isPrintPortal: boolean): React.JSX.Element => (
    <article
      className={`constancia-sheet ug-constancia-sheet${customBgAvailable ? ' is-official-bg' : ''}`}
      data-testid={isPrintPortal ? 'ug-constancia-print-sheet' : 'ug-constancia-sheet'}
      aria-label={isPrintPortal ? undefined : 'Documento imprimible de Constancia Oficial UG'}
    >
      {customBgAvailable && (
        <img
          src={customBgUrl}
          alt=""
          aria-hidden="true"
          className="ug-constancia-sheet__bg"
          onError={() => setCustomBgAvailable(false)}
        />
      )}

      {!eligibility.eligible && !isPrintPortal && (
        <div
          className="ug-constancia-sheet__watermark"
          data-testid="certificate-preview-watermark"
          aria-hidden="true"
        >
          VISTA PREVIA · SIN VALIDEZ OFICIAL
        </div>
      )}

      <div className="ug-constancia-sheet__frame">
        <header className="ug-constancia-sheet__header">
          {!customBgAvailable && (
            <div className="ug-constancia-sheet__crest" aria-hidden="true">UG</div>
          )}
          <div className="ug-constancia-sheet__header-text">
            {!customBgAvailable && (
              <span className="ug-constancia-sheet__inst">UNIVERSIDAD DE GUANAJUATO</span>
            )}
            <span className="ug-constancia-sheet__unit">{UG_AUTHORITY_SHORT_NAME}</span>
          </div>
          <div
            className="ug-constancia-sheet__folio-box"
            data-testid={isPrintPortal ? undefined : 'certificate-folio'}
          >
            <span>FOLIO VERIFICABLE</span>
            <strong>{eligibility.certificateFolio}</strong>
          </div>
        </header>

        <div className="ug-constancia-sheet__body">
          <div className="ug-constancia-sheet__title-block">
            {!customBgAvailable && (
              <span className="ug-constancia-sheet__grant">OTORGA LA PRESENTE</span>
            )}
            <h1>CONSTANCIA DE CAPACITACIÓN</h1>
            <p className="ug-constancia-sheet__subtitle">
              Simulador Práctico Institucional «Defensor Garante» · Mesas 1, 2 y 3
            </p>
          </div>

          <section className="ug-constancia-sheet__recipient" aria-label="Datos de la persona acreditada">
            <span className="ug-constancia-sheet__to">A favor de:</span>
            <strong className="ug-constancia-sheet__name">{holderName}</strong>
            <div className="ug-constancia-sheet__area">
              <span>ÁREA O DIVISIÓN UNIVERSITARIA</span>
              <strong>{holderArea}</strong>
            </div>
          </section>

          <p className="ug-constancia-sheet__statement">
            Por haber completado satisfactoriamente el análisis normativo, la elaboración de versiones públicas, la
            deliberación ante Comité y la sustanciación ante la Autoridad Garante en Materia de Transparencia y
            Protección de Datos Personales de la Universidad de Guanajuato en los siguientes expedientes:
          </p>

          <table className="ug-constancia-table" aria-label="Expedientes acreditados en capacitación">
            <thead>
              <tr>
                <th scope="col">Folio</th>
                <th scope="col">Expediente formativo</th>
                <th scope="col">Estatus</th>
                <th scope="col">Mérito</th>
              </tr>
            </thead>
            <tbody>
              {eligibility.caseRows.map((row) => (
                <tr key={row.folio}>
                  <td><strong>{row.folio}</strong></td>
                  <td>{row.shortTitle}</td>
                  <td>{row.accredited ? 'Acreditado' : 'Pendiente'}</td>
                  <td>
                    {row.accredited && row.scorePercent !== null
                      ? `${row.meritLabel} (${row.scorePercent}%)`
                      : 'Por acreditar'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <footer className="ug-constancia-sheet__footer">
            <div className="ug-constancia-sheet__date">
              <span>Lugar y fecha de emisión:</span>
              <strong>Guanajuato, Gto., a {formattedDate}</strong>
              {eligibility.averageScore !== null && (
                <small>
                  Promedio de acreditación: {eligibility.averageScore}% ({eligibility.accreditedCount}/{eligibility.totalRequired} expedientes)
                </small>
              )}
            </div>

            <div className="ug-constancia-sheet__qr">
              <svg
                className="ug-constancia-sheet__qr-svg"
                data-testid={isPrintPortal ? undefined : 'certificate-qr-svg'}
                data-qr-url={verificationUrl}
                viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                role="img"
                aria-label={`Código QR de validación institucional para folio ${eligibility.certificateFolio}`}
              >
                <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#ffffff" />
                <path d={qrSvg.pathD} fill="#102438" />
              </svg>
              <div className="ug-constancia-sheet__qr-caption">
                <strong>Validación institucional · Autoridad Garante UG</strong>
                <span>Folio: {eligibility.certificateFolio}</span>
                <span className="ug-constancia-sheet__qr-url">{UG_AUTHORITY_URL}</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );

  return (
    <>
      <div
        className="ug-constancia-backdrop no-print"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div
          className="ug-constancia-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ug-constancia-title"
          data-testid="ug-constancia-modal"
        >
          <div className="ug-constancia-toolbar no-print">
            <div className="ug-constancia-toolbar__status">
              <ScaleIcon />
              <div>
                <strong id="ug-constancia-title">
                  {eligibility.eligible
                    ? 'Constancia Oficial de Capacitación UG'
                    : 'Vista previa de Constancia UG (Tamaño Carta)'}
                </strong>
                {eligibility.eligible ? (
                  <span>
                    Emitida por la Autoridad Garante UG ({UG_AUTHORITY_URL}) · Folio {eligibility.certificateFolio}
                  </span>
                ) : (
                  <span className="ug-constancia-blocked-notice" data-testid="certificate-blocked-notice">
                    Impresión bloqueada: {eligibility.missingReasons.join(' ')}
                  </span>
                )}
              </div>
            </div>
            <div className="ug-constancia-toolbar__actions">
              <button
                type="button"
                className="ug-constancia-btn-print"
                data-testid="print-certificate-btn"
                disabled={!eligibility.eligible}
                title={
                  eligibility.eligible
                    ? 'Imprimir constancia oficial en hoja Tamaño Carta'
                    : 'Acredita los 4 expedientes y registra tu perfil @ugto.mx para habilitar la impresión'
                }
                onClick={handlePrint}
              >
                Imprimir / Guardar como PDF
              </button>
              <button
                type="button"
                className="ug-constancia-btn-close"
                onClick={onClose}
              >
                Cerrar
              </button>
            </div>
          </div>

          <div className="ug-constancia-scroll">
            {renderSheet(false)}
          </div>
        </div>
      </div>

      {eligibility.eligible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="ug-constancia-print-portal" aria-hidden="true">
            {renderSheet(true)}
          </div>,
          document.body,
        )}
    </>
  );
}

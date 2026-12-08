import type { CertificateEligibilityEvaluation, EnlaceTrainingProfile } from '../domain/trainingProfile';
import { ScaleIcon } from '../../shared/ui/UgIcons';
import './trainingBanner.css';

export interface TrainingBannerProps {
  readonly profile: EnlaceTrainingProfile | null;
  readonly eligibility: CertificateEligibilityEvaluation;
  readonly onOpenRegistration: () => void;
  readonly onOpenCertificate: () => void;
}

export function TrainingBanner({
  profile,
  eligibility,
  onOpenRegistration,
  onOpenCertificate,
}: TrainingBannerProps): React.JSX.Element {
  return (
    <section
      className="ug-training-banner"
      data-testid="ug-training-banner"
      aria-label="Modo Capacitación de Enlaces UG"
    >
      <div className="ug-training-banner__identity">
        <span className="ug-training-banner__eyebrow">
          CAPACITACIÓN · AUTORIDAD GARANTE EN MATERIA DE TRANSPARENCIA Y PROTECCIÓN DE DATOS PERSONALES UG (ugto.mx/ag)
        </span>
        {profile ? (
          <div className="ug-training-banner__profile" data-testid="training-active-profile">
            <strong>{profile.fullName}</strong>
            <span>
              NUE {profile.nue} · {profile.areaOrDivision} · {profile.email}
            </span>
          </div>
        ) : (
          <p className="ug-training-banner__prompt">
            Registra tu nombre, correo <code>@ugto.mx</code>, NUE (4 a 6 dígitos) y área para emitir tu constancia oficial.
          </p>
        )}
      </div>

      <div className="ug-training-banner__progress" data-testid="training-progress-badge">
        <span>AVANCE DE CAPACITACIÓN</span>
        <strong>
          {eligibility.accreditedCount}/{eligibility.totalRequired} expedientes acreditados
        </strong>
      </div>

      <div className="ug-training-banner__actions">
        <button
          type="button"
          className="ug-training-banner__btn-secondary"
          data-testid="open-training-registration-btn"
          onClick={onOpenRegistration}
        >
          {profile ? 'Editar datos del enlace' : 'Registrar Enlace UG'}
        </button>

        {eligibility.eligible ? (
          <button
            type="button"
            className="ug-training-banner__btn-primary"
            data-testid="generate-certificate-btn"
            onClick={onOpenCertificate}
          >
            <ScaleIcon />
            <span>Generar constancia de capacitación</span>
          </button>
        ) : (
          <button
            type="button"
            className="ug-training-banner__btn-preview"
            data-testid="preview-certificate-btn"
            onClick={onOpenCertificate}
          >
            Vista previa de constancia
          </button>
        )}
      </div>
    </section>
  );
}

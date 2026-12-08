import { useEffect, useState, type FormEvent } from 'react';
import {
  UG_COMMON_AREAS,
  validateEnlaceProfile,
  type EnlaceProfileValidationErrors,
  type EnlaceTrainingProfile,
} from '../domain/trainingProfile';
import './enlaceRegistrationModal.css';

export interface EnlaceRegistrationModalProps {
  readonly initialProfile: EnlaceTrainingProfile | null;
  readonly onSave: (profile: EnlaceTrainingProfile) => void;
  readonly onClear?: () => void;
  readonly onClose: () => void;
}

export function EnlaceRegistrationModal({
  initialProfile,
  onSave,
  onClear,
  onClose,
}: EnlaceRegistrationModalProps): React.JSX.Element {
  const [fullName, setFullName] = useState<string>(initialProfile?.fullName ?? '');
  const [email, setEmail] = useState<string>(initialProfile?.email ?? '');
  const [nue, setNue] = useState<string>(initialProfile?.nue ?? '');
  const [areaOrDivision, setAreaOrDivision] = useState<string>(initialProfile?.areaOrDivision ?? '');
  const [errors, setErrors] = useState<Readonly<EnlaceProfileValidationErrors>>({});

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const validation = validateEnlaceProfile({
      fullName,
      email,
      nue,
      areaOrDivision,
    });
    if (!validation.valid || !validation.profile) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onSave(validation.profile);
  };

  return (
    <div
      className="ug-training-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="ug-training-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ug-training-modal-title"
        data-testid="enlace-registration-modal"
      >
        <header className="ug-training-dialog__header">
          <div>
            <span className="ug-training-dialog__eyebrow">
              AUTORIDAD GARANTE UG · ugto.mx/ag
            </span>
            <h2 id="ug-training-modal-title">Registro de Enlace de Transparencia</h2>
          </div>
          <button
            type="button"
            className="ug-training-dialog__close"
            onClick={onClose}
          >
            Cerrar
          </button>
        </header>

        <form className="ug-training-form" onSubmit={handleSubmit} noValidate>
          <p className="ug-training-form__intro">
            Estos datos se integrarán en tu Constancia Oficial emitida por la Autoridad Garante en Materia de Transparencia y Protección de Datos Personales de la Universidad de Guanajuato al acreditar los 4 expedientes.
          </p>

          <div className="ug-training-field">
            <label htmlFor="training-full-name">Nombre completo</label>
            <input
              id="training-full-name"
              type="text"
              placeholder="Ej. Ana Sofía Herrera Gómez"
              value={fullName}
              onChange={(event) => setFullName(event.currentTarget.value)}
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName && (
              <span className="ug-training-field__error" role="alert">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="ug-training-field">
            <label htmlFor="training-email">Correo institucional (@ugto.mx)</label>
            <input
              id="training-email"
              type="email"
              placeholder="nombre.apellido@ugto.mx"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && (
              <span className="ug-training-field__error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="ug-training-field">
            <label htmlFor="training-nue">NUE (4 a 6 dígitos numéricos)</label>
            <input
              id="training-nue"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Ej. 02279 o 104512"
              value={nue}
              onChange={(event) => setNue(event.currentTarget.value)}
              aria-invalid={Boolean(errors.nue)}
            />
            {errors.nue && (
              <span className="ug-training-field__error" role="alert">
                {errors.nue}
              </span>
            )}
          </div>

          <div className="ug-training-field">
            <label htmlFor="training-area">Área o División universitaria</label>
            <input
              id="training-area"
              type="text"
              list="ug-areas-datalist"
              placeholder="Ej. División de Ciencias Sociales y Humanidades"
              value={areaOrDivision}
              onChange={(event) => setAreaOrDivision(event.currentTarget.value)}
              aria-invalid={Boolean(errors.areaOrDivision)}
            />
            <datalist id="ug-areas-datalist">
              {UG_COMMON_AREAS.map((area) => (
                <option key={area} value={area} />
              ))}
            </datalist>
            {errors.areaOrDivision && (
              <span className="ug-training-field__error" role="alert">
                {errors.areaOrDivision}
              </span>
            )}
          </div>

          <div className="ug-training-form__actions">
            {initialProfile && onClear && (
              <button
                type="button"
                className="ug-training-form__clear"
                onClick={onClear}
              >
                Limpiar registro
              </button>
            )}
            <button
              type="submit"
              className="ug-training-form__submit"
              data-testid="save-training-profile-btn"
            >
              Guardar registro de Enlace UG
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

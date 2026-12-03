import { useEffect, useState } from 'react';
import type { UGRemisionEmailData } from '../domain/ugCaseBankTypes';
import { HelpTooltip } from '../../shared/ui/HelpTooltip';
import { MailIcon } from '../../shared/ui/UgIcons';
import { UG_HELP_GLOSSARY } from '../../shared/ui/ugHelpGlossary';
import './solicitudRemisionModal.css';

export interface SolicitudRemisionModalProps {
  readonly folio: string;
  readonly email: UGRemisionEmailData;
}

export function SolicitudRemisionModal({ folio, email }: SolicitudRemisionModalProps): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="ug-remision-fab"
        data-testid="open-remision-email-btn"
        onClick={() => setOpen(true)}
      >
        <MailIcon />
        <span>Ver correo de solicitud</span>
      </button>

      {open && (
        <div
          className="ug-remision-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div
            className="ug-remision-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ug-remision-title"
            data-testid="solicitud-remision-modal"
          >
            <header className="ug-remision-dialog__header">
              <div>
                <span className="ug-remision-dialog__eyebrow">
                  UNIDAD DE TRANSPARENCIA · UNIVERSIDAD DE GUANAJUATO
                </span>
                <h2 id="ug-remision-title">
                  <MailIcon />
                  <span>Correo oficial de remisión · {folio}</span>
                </h2>
              </div>
              <button
                type="button"
                className="ug-remision-dialog__close"
                onClick={() => setOpen(false)}
              >
                Cerrar
              </button>
            </header>

            <div className="ug-remision-dialog__body">
              <table className="ug-remision-table" aria-label={`Tabla oficial de remisión del expediente ${folio}`}>
                <tbody>
                  <tr>
                    <th scope="row">Fecha de envío</th>
                    <td>{email.fechaEnvio}</td>
                  </tr>
                  <tr>
                    <th scope="row">Folio SISAI</th>
                    <td>
                      <strong className="ug-remision-mono">{email.folioSisai}</strong>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Folio interno</th>
                    <td>{email.folioInterno}</td>
                  </tr>
                  <tr>
                    <th scope="row">Dirigido a</th>
                    <td>{email.dirigidoA}</td>
                  </tr>
                  <tr>
                    <th scope="row">Asunto (Solicitud ciudadana)</th>
                    <td>
                      <blockquote className="ug-remision-quote">{email.asuntoEnPrimeraPersona}</blockquote>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Anexos</th>
                    <td>{email.anexos}</td>
                  </tr>
                  <tr>
                    <th scope="row">Solicitud para efectos</th>
                    <td>
                      <ul className="ug-remision-effects">
                        <li>
                          <strong>Forma de entrega:</strong> {email.formaEntrega}
                        </li>
                        <li>
                          <strong>Fecha de ingreso:</strong> {email.fechaIngreso}
                        </li>
                        <li>
                          <strong>Fecha y hora límite de respuesta:</strong> {email.fechaHoraLimite}
                        </li>
                        <li>
                          <strong>Envío requerido:</strong> {email.formatosEnvio}
                        </li>
                        <li>
                          <strong>Persona de seguimiento:</strong> {email.personaSeguimiento}
                        </li>
                        <li>
                          <strong>
                            Aviso de Comité de Transparencia
                            <HelpTooltip {...UG_HELP_GLOSSARY.PLAZO_4_DIAS} />:
                          </strong>{' '}
                          {email.avisoComiteCuatroDias}
                        </li>
                        <li>
                          <strong>Fundamento reglamentario:</strong> {email.articulosReglamento}
                        </li>
                      </ul>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Copia digital</th>
                    <td>{email.copiaDigital}</td>
                  </tr>
                  <tr>
                    <th scope="row">Previsión legal</th>
                    <td className="ug-remision-legal">{email.previsionLegal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

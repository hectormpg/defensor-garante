import { useEffect, useState } from 'react';
import './normativeLibraryModal.css';

export interface NormativeLibraryModalProps {
  readonly onClose: () => void;
}

type NormativeTabId = 'ALL' | 'PLAZOS' | 'TESTADO' | 'COMITE' | 'AUTORIDAD';

interface NormativeEntry {
  readonly badge: string;
  readonly title: string;
  readonly summary: string;
  readonly legalBasis: string;
}

interface NormativeSection {
  readonly id: Exclude<NormativeTabId, 'ALL'>;
  readonly heading: string;
  readonly subtitle: string;
  readonly entries: readonly NormativeEntry[];
}

const NORMATIVE_SECTIONS: readonly NormativeSection[] = [
  {
    id: 'PLAZOS',
    heading: 'Plazos UG',
    subtitle: 'Cómputo en días hábiles conforme a la LTAIPEG y lineamientos internos de la Universidad de Guanajuato.',
    entries: [
      {
        badge: '4 días hábiles',
        title: 'Sometimiento al Comité de Transparencia UG',
        summary:
          'Plazo interno máximo para turnar al Comité los proyectos de clasificación de reserva, confidencialidad, ampliación de plazo o declaratoria formal de inexistencia.',
        legalBasis: 'Normativa interna UG · Enlaces de Transparencia',
      },
      {
        badge: '5 días hábiles',
        title: 'Respuesta ordinaria en PNT / SISAI',
        summary:
          'Plazo legal general para notificar respuesta a solicitudes de acceso a la información pública (ampliable de forma excepcional hasta por 3 días hábiles mediante acuerdo fundado del Comité).',
        legalBasis: 'Art. 99 LTAIPEG · Plataforma Nacional de Transparencia',
      },
      {
        badge: '10 días hábiles',
        title: 'Cumplimiento de resoluciones de la Autoridad Garante',
        summary:
          'Término ordinario otorgado al sujeto obligado para dar cumplimiento a las resoluciones emitidas en recursos de revisión e informar a la Autoridad Garante.',
        legalBasis: 'Resolución AG-UG-RRAIP · Ejecución y cumplimiento',
      },
      {
        badge: '15 días hábiles',
        title: 'Interposición de Recurso de Revisión',
        summary:
          'Plazo con el que cuenta la persona solicitante para impugnar ante la Autoridad Garante UG la respuesta o falta de respuesta a su solicitud.',
        legalBasis: 'Art. 141 LTAIPEG · Autoridad Garante UG',
      },
    ],
  },
  {
    id: 'TESTADO',
    heading: 'Testado y Datos Personales',
    subtitle: 'Criterios para elaborar versiones públicas y distinguir información laboral pública de datos personales protegidos.',
    entries: [
      {
        badge: 'Art. 26 Fracc. VIII vs Art. 111 Fracc. I',
        title: 'Remuneración pública vs. datos privados',
        summary:
          'El sueldo bruto y neto, prestaciones, puesto, adscripción y número de plaza son públicos por obligación de transparencia. En contraste, RFC, CURP, domicilio particular, CLABE bancaria y deducciones personales privadas deben testarse.',
        legalBasis: 'Art. 26 Fracc. VIII y Art. 111 Fracc. I LTAIPEG · LPDPPSOEG',
      },
      {
        badge: 'Plumón Negro vs. Ámbar',
        title: 'Clasificación de testado en Mesa 2',
        summary:
          'Usa Plumón Negro (Confidencial) para datos personales identificativos o patrimoniales privados (sin temporalidad). Usa Plumón Ámbar (Reservada) solo para información cuya divulgación cause riesgo acreditable y sujeto a plazo de reserva.',
        legalBasis: 'Lineamientos Generales en Materia de Clasificación y Desclasificación',
      },
      {
        badge: 'NUE 6 dígitos · Datos UG',
        title: 'Identificadores internos y deducciones personales',
        summary:
          'El NUE de 6 dígitos numéricos, las aportaciones sindicales o pensiones alimenticias en recibos de nómina y los domicilios particulares de proveedores personas físicas requieren protección en versión pública.',
        legalBasis: 'Art. 77 Fracc. I LTAIPEG · Protección de datos en la UG',
      },
    ],
  },
  {
    id: 'COMITE',
    heading: 'Criterios de Comité UG',
    subtitle: 'Precedentes aplicables al análisis de versiones públicas, búsqueda exhaustiva y clasificación.',
    entries: [
      {
        badge: 'Criterio SO/005/2024',
        title: 'Versión pública y motivación por dato testado',
        summary:
          'La confidencialidad de datos personales no exige prueba de daño, pero el acuerdo del Comité debe identificar de forma precisa cada dato testado y su fundamento legal específico.',
        legalBasis: 'Comité de Transparencia UG · Criterio SO/005/2024',
      },
      {
        badge: 'Cero Estadístico',
        title: 'Respuesta directa cuando el registro es cero',
        summary:
          'Cuando la unidad competente realiza búsqueda exhaustiva y acredita que el dato numérico buscado es cero (0), debe informar dicho valor directamente sin tramitar declaratoria de inexistencia ante el Comité.',
        legalBasis: 'Criterio sobre Cero Estadístico · Criterio 18/13',
      },
      {
        badge: 'Criterio 1/16 IACIP / SO-012-2023',
        title: 'Búsqueda exhaustiva previa a inexistencia',
        summary:
          'Solo procede confirmar la inexistencia cuando se documentan actas circunstanciadas y oficios de búsqueda en todas las áreas normativamente competentes para poseer la información.',
        legalBasis: 'Criterio 1/16 IACIP · Acuerdo SO-012-2023',
      },
      {
        badge: 'Excepción absoluta',
        title: 'Actos de corrupción acreditados y derechos humanos',
        summary:
          'No podrá invocarse reserva alguna respecto de información relacionada con violaciones graves a derechos humanos o actos de corrupción acreditados por autoridad competente.',
        legalBasis: 'Art. 73 último párrafo LTAIPEG · Prohibición de reserva',
      },
    ],
  },
  {
    id: 'AUTORIDAD',
    heading: 'Autoridad Garante',
    subtitle: 'Estándares revisores de la Autoridad Garante en Materia de Transparencia y Protección de Datos Personales UG.',
    entries: [
      {
        badge: 'Criterios 4/22 y 5/22 IACIP',
        title: 'Congruencia, exhaustividad y fundamentación estricta',
        summary:
          'Las respuestas deben corresponder exactamente con lo pedido (congruencia) y cubrir todos los puntos solicitados tras agotar las áreas competentes (exhaustividad). Toda negativa o versión pública mal fundada se revoca o modifica.',
        legalBasis: 'Criterios 4/22 y 5/22 IACIP · Revisión en segunda instancia',
      },
      {
        badge: 'AG-UG-RRAIP-NNN-2026',
        title: 'Nomenclatura oficial de Recursos de Revisión UG',
        summary:
          'Los recursos de revisión sustanciados ante la Autoridad Garante de la Universidad de Guanajuato se identifican con el formato oficial AG-UG-RRAIP-NNN-2026 (ej. AG-UG-RRAIP-014-2026, AG-UG-RRAIP-019-2026, AG-UG-RRAIP-022-2026).',
        legalBasis: 'Registro oficial · Autoridad Garante UG',
      },
      {
        badge: 'https://ugto.mx/ag',
        title: 'Portal oficial de la Autoridad Garante UG',
        summary:
          'Consulta criterios vigentes, resoluciones públicas, constancias verificables de capacitación y avisos institucionales de la Autoridad Garante en Materia de Transparencia y Protección de Datos Personales de la UG.',
        legalBasis: 'Sitio institucional: https://ugto.mx/ag',
      },
    ],
  },
];

const TAB_OPTIONS: ReadonlyArray<{ id: NormativeTabId; label: string }> = [
  { id: 'ALL', label: 'Todas las secciones (4)' },
  { id: 'PLAZOS', label: 'Plazos UG' },
  { id: 'TESTADO', label: 'Testado y Datos Personales' },
  { id: 'COMITE', label: 'Criterios de Comité UG' },
  { id: 'AUTORIDAD', label: 'Autoridad Garante' },
];

export function NormativeLibraryModal({ onClose }: NormativeLibraryModalProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<NormativeTabId>('ALL');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const visibleSections =
    activeTab === 'ALL'
      ? NORMATIVE_SECTIONS
      : NORMATIVE_SECTIONS.filter((section) => section.id === activeTab);

  return (
    <div
      className="normative-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="normative-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="normative-library-title"
        data-testid="normative-library-modal"
      >
        <header className="normative-modal__header">
          <div className="normative-modal__title-group">
            <span className="normative-modal__eyebrow">
              BIBLIOTECA NORMATIVA · UNIVERSIDAD DE GUANAJUATO
            </span>
            <h2 id="normative-library-title">Compendio Normativo de Transparencia UG</h2>
            <p>
              Referencia rápida para sustanciar recepción, turnado, búsqueda, versiones públicas y resoluciones institucionales.
            </p>
          </div>
          <button
            type="button"
            className="normative-modal__close"
            onClick={onClose}
          >
            Volver a la oficina
          </button>
        </header>

        <nav className="normative-modal__tabs" aria-label="Secciones normativas UG">
          {TAB_OPTIONS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`normative-modal__tab${selected ? ' is-active' : ''}`}
                aria-pressed={selected}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="normative-modal__body">
          {visibleSections.map((section) => (
            <section
              key={section.id}
              className="normative-section"
              aria-labelledby={`normative-section-${section.id}`}
              data-normative-section={section.id}
            >
              <div className="normative-section__head">
                <h3 id={`normative-section-${section.id}`}>{section.heading}</h3>
                <p>{section.subtitle}</p>
              </div>
              <div className="normative-section__grid">
                {section.entries.map((entry) => (
                  <article key={entry.title} className="normative-card">
                    <span className="normative-card__badge">{entry.badge}</span>
                    <h4>{entry.title}</h4>
                    <p>{entry.summary}</p>
                    <small>{entry.legalBasis}</small>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="normative-modal__footer">
          <span>
            Autoridad Garante en Materia de Transparencia y Protección de Datos Personales UG ·{' '}
            <a href="https://ugto.mx/ag" target="_blank" rel="noreferrer">
              https://ugto.mx/ag
            </a>
          </span>
          <button
            type="button"
            className="normative-modal__footer-btn"
            onClick={onClose}
          >
            Cerrar biblioteca
          </button>
        </footer>
      </div>
    </div>
  );
}

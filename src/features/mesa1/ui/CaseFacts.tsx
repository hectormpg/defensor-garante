import '../styles/mesa1.css';

const FACT_LABELS: Readonly<Record<string, string>> = Object.freeze({
  topic: 'Tema',
  publicPageEvidence: 'Evidencia de página pública',
  sourceSpecified: 'Fuente indicada',
  periodsRequested: 'Periodos solicitados',
  areaCount: 'Áreas relacionadas',
  areaResponsesReceived: 'Respuestas de área recibidas',
  substantiveAnalysisRequired: 'Requiere análisis posterior',
  periodSpecified: 'Periodo especificado',
  requestedFormat: 'Formato solicitado',
  requestedComponents: 'Componentes solicitados',
  searchMethodRecorded: 'Método de búsqueda registrado',
  repositoriesRecorded: 'Repositorios mencionados en la constancia',
  yearSpecified: 'Año especificado',
  requestedRecordGroups: 'Grupos documentales solicitados',
  systemsSpecified: 'Sistemas identificados en el expediente',
  systemsVerified: 'Sistemas reportados como verificados',
  syntheticProgram: 'Programa sintético',
  programCode: 'Clave del programa',
  requestedCycles: 'Ciclos solicitados',
  noPersonalRecordsRequested: 'No se solicitan datos personales',
});

const TOPIC_LABELS: Readonly<Record<string, string>> = Object.freeze({
  remuneraciones: 'Remuneraciones',
  remunerations: 'Remuneraciones',
  'remunerations-and-appointments': 'Remuneraciones y nombramientos',
  'variable-payments': 'Pagos variables',
  'service-contract': 'Contrato de servicios',
  'contracts-deliverables-payments': 'Contratos, entregables y pagos',
  'service-deliverables': 'Entregables de servicios',
  'scholarship-program': 'Programa de becas',
  'scholarship-awards': 'Apoyos de becas',
  'individual-scholarship-records': 'Registros individuales de becas',
});

function presentFactValue(key: string, value: unknown): string {
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (key === 'topic') return TOPIC_LABELS[String(value)] ?? 'Tema de práctica';
  if (key === 'requestedFormat' && value === 'electronic') return 'Electrónico';
  return String(value);
}

export function CaseFacts({ facts }: { readonly facts: Readonly<Record<string, unknown>> }): React.JSX.Element {
  return (
    <dl className="mesa1-task__facts">
      {Object.entries(facts).map(([key, value]) => (
        <div key={key}>
          <dt>{FACT_LABELS[key] ?? 'Dato del expediente'}</dt>
          <dd>{presentFactValue(key, value)}</dd>
        </div>
      ))}
    </dl>
  );
}

import type { InteractionPoint, InteractionPointId } from '../domain/interactionGraph';

export const INTERACTION_POINT_IDS = Object.freeze([
  'INBOX',
  'DESK',
  'AREA_DIRECTORY',
  'ARCHIVE',
  'LEGAL_LIBRARY',
  'OUTPUT',
] as const);

export const INTERACTION_POINTS: Readonly<Record<InteractionPointId, InteractionPoint>> = Object.freeze({
  INBOX: Object.freeze({
    id: 'INBOX',
    label: 'Bandeja de solicitudes',
    purpose: 'Recibir y abrir solicitudes nuevas.',
  }),
  DESK: Object.freeze({
    id: 'DESK',
    label: 'Mesa de expediente',
    purpose: 'Leer, organizar y continuar el expediente activo.',
  }),
  AREA_DIRECTORY: Object.freeze({
    id: 'AREA_DIRECTORY',
    label: 'Directorio y turnado',
    purpose: 'Identificar áreas y gestionar turnos de búsqueda.',
  }),
  ARCHIVE: Object.freeze({
    id: 'ARCHIVE',
    label: 'Archivo',
    purpose: 'Consultar antecedentes y documentos del expediente.',
  }),
  LEGAL_LIBRARY: Object.freeze({
    id: 'LEGAL_LIBRARY',
    label: 'Biblioteca normativa',
    purpose: 'Consultar plazos UG, reglas de testado, criterios del Comité y Autoridad Garante.',
  }),
  OUTPUT: Object.freeze({
    id: 'OUTPUT',
    label: 'Salida y notificación',
    purpose: 'Preparar o formalizar la respuesta del expediente.',
  }),
});

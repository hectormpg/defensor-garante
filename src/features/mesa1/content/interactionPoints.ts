import type { InteractionPoint, InteractionPointId, PresentationVector3 } from '../domain/interactionGraph';

export const INTERACTION_POINT_IDS = Object.freeze([
  'INBOX',
  'DESK',
  'AREA_DIRECTORY',
  'ARCHIVE',
  'LEGAL_LIBRARY',
  'OUTPUT',
] as const);

function vector3(x: number, y: number, z: number): PresentationVector3 {
  return Object.freeze([x, y, z]) as PresentationVector3;
}

export const INTERACTION_POINTS: Readonly<Record<InteractionPointId, InteractionPoint>> = Object.freeze({
  INBOX: Object.freeze({
    id: 'INBOX',
    label: 'Bandeja de solicitudes',
    purpose: 'Recibir y abrir solicitudes nuevas.',
    avatarPosition: vector3(-2.8, 0, 1.8),
    avatarFacing: 0.4,
    cameraPosition: vector3(-4.2, 2.6, 4.6),
    cameraTarget: vector3(-2.8, 1.2, 1.8),
  }),
  DESK: Object.freeze({
    id: 'DESK',
    label: 'Mesa de expediente',
    purpose: 'Leer, organizar y continuar el expediente activo.',
    avatarPosition: vector3(-0.8, 0, 0.4),
    avatarFacing: 0,
    cameraPosition: vector3(-2.2, 2.4, 3.4),
    cameraTarget: vector3(-0.8, 1.1, 0.4),
  }),
  AREA_DIRECTORY: Object.freeze({
    id: 'AREA_DIRECTORY',
    label: 'Directorio y turnado',
    purpose: 'Identificar áreas y gestionar turnos de búsqueda.',
    avatarPosition: vector3(2.3, 0, 1.5),
    avatarFacing: -0.5,
    cameraPosition: vector3(4.1, 2.5, 4.2),
    cameraTarget: vector3(2.3, 1.2, 1.5),
  }),
  ARCHIVE: Object.freeze({
    id: 'ARCHIVE',
    label: 'Archivo',
    purpose: 'Consultar antecedentes y documentos del expediente.',
    avatarPosition: vector3(-3.3, 0, -1.8),
    avatarFacing: 0.9,
    cameraPosition: vector3(-4.8, 2.5, -0.1),
    cameraTarget: vector3(-3.3, 1.2, -1.8),
  }),
  LEGAL_LIBRARY: Object.freeze({
    id: 'LEGAL_LIBRARY',
    label: 'Biblioteca normativa',
    purpose: 'Consultar fuentes y apoyo formativo permitido por el modo.',
    avatarPosition: vector3(3.2, 0, -1.7),
    avatarFacing: -0.8,
    cameraPosition: vector3(4.7, 2.5, 0),
    cameraTarget: vector3(3.2, 1.2, -1.7),
  }),
  OUTPUT: Object.freeze({
    id: 'OUTPUT',
    label: 'Salida y notificación',
    purpose: 'Preparar o formalizar la respuesta del expediente.',
    avatarPosition: vector3(0, 0, -3.2),
    avatarFacing: Math.PI,
    cameraPosition: vector3(1.6, 2.6, -5.1),
    cameraTarget: vector3(0, 1.2, -3.2),
  }),
});

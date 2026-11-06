import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const states: OfficeNavigationHudProps['states'] = {
  INBOX: { completed: false, unavailableReason: null },
  DESK: { completed: false, unavailableReason: null },
  AREA_DIRECTORY: { completed: false, unavailableReason: null },
  ARCHIVE: { completed: false, unavailableReason: null },
  LEGAL_LIBRARY: { completed: false, unavailableReason: null },
  OUTPUT: { completed: false, unavailableReason: 'Registra primero Recepción, Turnado y Búsqueda.' },
};

describe('OfficeNavigationHud', () => {
  it('renders exactly six existing points in one navigation row with named buttons', () => {
    const tree = elements(OfficeNavigationHud({ activePoint: null, states, onSelectPoint: vi.fn(), onOpenPoint: vi.fn() }));
    const nav = tree.find(({ type, props }) => type === 'nav' && (props as { 'aria-label'?: string })['aria-label'] === 'Estaciones de la oficina');
    const buttons = tree.filter(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id']);
    expect(nav?.props).toMatchObject({ className: 'mesa1-office-hud__stations' });
    expect(buttons.map(({ props }) => (props as { 'data-point-id': string })['data-point-id'])).toEqual(INTERACTION_POINT_IDS);
    expect(buttons.every(({ props }) => Boolean((props as { 'aria-label'?: string })['aria-label']))).toBe(true);
  });

  it('keeps selection separate from opening and exposes contextual purpose and status', () => {
    const onSelectPoint = vi.fn();
    const onOpenPoint = vi.fn();
    const tree = elements(OfficeNavigationHud({ activePoint: 'INBOX', states, onSelectPoint, onOpenPoint }));
    const inbox = tree.find(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id'] === 'INBOX');
    (inbox?.props as { onClick: () => void }).onClick();
    expect(onSelectPoint).toHaveBeenCalledExactlyOnceWith('INBOX');
    expect(onOpenPoint).not.toHaveBeenCalled();
    expect(tree.some(({ type, props }) => type === 'p' && String((props as { children?: ReactNode }).children).includes('Recibir y abrir solicitudes nuevas.'))).toBe(true);
    expect(tree.some(({ type, props }) => type === 'button' && String((props as { children?: ReactNode }).children).includes('Abrir actividad'))).toBe(true);
  });

  it('shows a blocked destination reason without making it openable', () => {
    const onOpenPoint = vi.fn();
    const tree = elements(OfficeNavigationHud({ activePoint: 'OUTPUT', states, onSelectPoint: vi.fn(), onOpenPoint }));
    const action = tree.find(({ type, props }) => type === 'button' && String((props as { children?: ReactNode }).children).includes('Abrir actividad'));
    expect(action?.props).toMatchObject({ disabled: true });
    expect(tree.some(({ props }) => String((props as { children?: ReactNode }).children).includes('Registra primero Recepción, Turnado y Búsqueda.'))).toBe(true);
    (action?.props as { onClick?: () => void } | undefined)?.onClick?.();
    expect(onOpenPoint).not.toHaveBeenCalled();
  });

  it('marks completed stations as registered and selected buttons as pressed', () => {
    const completedStates = { ...states, INBOX: { completed: true, unavailableReason: null } };
    const tree = elements(OfficeNavigationHud({ activePoint: 'INBOX', states: completedStates, onSelectPoint: vi.fn(), onOpenPoint: vi.fn() }));
    const inbox = tree.find(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id'] === 'INBOX');
    expect(inbox?.props).toMatchObject({ 'aria-pressed': true });
    expect(tree.some(({ props }) => String((props as { children?: ReactNode }).children).includes('Registrada'))).toBe(true);
  });
});

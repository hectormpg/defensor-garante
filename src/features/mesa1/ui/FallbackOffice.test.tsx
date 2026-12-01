import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import { FallbackOffice } from './FallbackOffice';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  if (element.type === OfficeNavigationHud) return [element, ...elements(OfficeNavigationHud(element.props as OfficeNavigationHudProps))];
  return [element, ...elements(element.props.children)];
}

const states: OfficeNavigationHudProps['states'] = Object.fromEntries(
  INTERACTION_POINT_IDS.map((pointId) => [pointId, { completed: false, unavailableReason: null }]),
) as OfficeNavigationHudProps['states'];

describe('FallbackOffice', () => {
  it('offers the shared six-station HUD inside the 2D room', () => {
    const tree = elements(FallbackOffice({ activePoint: null, stationStates: states, onSelectPoint: vi.fn(), onOpenPoint: vi.fn() }));
    const ids = tree.filter(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id']).map(({ props }) => (props as { 'data-point-id': string })['data-point-id']);
    expect(ids).toEqual(INTERACTION_POINT_IDS);
    expect(tree.some(({ type, props }) => type === 'div' && String((props as { className?: string }).className).includes('mesa1-map__room'))).toBe(true);
  });

  it('selects immediately in fallback and opens only after the explicit activity action', () => {
    const onSelectPoint = vi.fn();
    const onOpenPoint = vi.fn();
    const tree = elements(FallbackOffice({ activePoint: 'ARCHIVE', stationStates: states, onSelectPoint, onOpenPoint }));
    const button = tree.find(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id'] === 'ARCHIVE');
    (button?.props as { onClick: () => void }).onClick();
    expect(onSelectPoint).toHaveBeenCalledExactlyOnceWith('ARCHIVE');
    expect(onOpenPoint).not.toHaveBeenCalled();
    const action = tree.find(({ type, props }) => type === 'button' && String((props as { children?: ReactNode }).children).includes('Abrir actividad'));
    (action?.props as { onClick: () => void }).onClick();
    expect(onOpenPoint).toHaveBeenCalledExactlyOnceWith('ARCHIVE');
  });

  it('keeps a blocked fallback destination selectable and explains why its activity is unavailable', () => {
    const blockedStates = { ...states, AREA_DIRECTORY: { completed: false, unavailableReason: 'Completa primero Recepci\u00f3n.' } };
    const onSelectPoint = vi.fn();
    const tree = elements(FallbackOffice({ activePoint: 'AREA_DIRECTORY', stationStates: blockedStates, onSelectPoint, onOpenPoint: vi.fn() }));
    const station = tree.find(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id'] === 'AREA_DIRECTORY');
    expect(station?.props).not.toHaveProperty('disabled');
    (station?.props as { onClick: () => void }).onClick();
    expect(onSelectPoint).toHaveBeenCalledWith('AREA_DIRECTORY');
    const action = tree.find(({ type, props }) => type === 'button' && String((props as { children?: ReactNode }).children).includes('Abrir actividad'));
    expect(action?.props).toMatchObject({ disabled: true });
    expect(tree.some(({ props }) => String((props as { children?: ReactNode }).children).includes('Completa primero Recepci\u00f3n.'))).toBe(true);
  });

  it('visually marks the selected station in the 2D fallback map', () => {
    const tree = elements(FallbackOffice({ activePoint: 'ARCHIVE', stationStates: states, onSelectPoint: vi.fn(), onOpenPoint: vi.fn() }));
    const selectedZone = tree.find(({ type, props }) => type === 'div' && (props as { className?: string }).className?.includes('mesa1-map__zone--archive'));
    expect((selectedZone?.props as { className?: string }).className).toContain('is-active');
  });
});

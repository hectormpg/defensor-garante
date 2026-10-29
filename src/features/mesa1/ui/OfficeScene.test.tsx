import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { INTERACTION_POINTS } from '../content/interactionPoints';
import { OfficePointObject, OfficeScene, type OfficeSceneProps } from './OfficeScene';
import { getOfficeAvatarPosition, getOfficeObjectPosition, getOfficeOverviewCameraPose } from './officePresentation';

vi.mock('@react-three/fiber', () => ({ Canvas: () => null }));
afterEach(() => vi.useRealTimers());

function findElements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(findElements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }, string | React.JSXElementConstructor<unknown>>;
  return [element, ...findElements(element.props.children)];
}

function props(onSelectPoint: OfficeSceneProps['onSelectPoint'], activePoint: OfficeSceneProps['activePoint'] = null): OfficeSceneProps {
  return {
    activePoint,
    transition: false,
    onSelectPoint,
    avatarAppearance: { presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy' },
    reducedMotion: false,
  };
}

describe('OfficeScene', () => {
  it('frames the overview closer than the previous wide establishing view', () => {
    const { position, target } = getOfficeOverviewCameraPose();
    const distance = Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]);
    expect(distance).toBeLessThan(Math.hypot(8, 7, 10));
  });

  it('places the avatar beside the desk object instead of overlapping it', () => {
    expect(INTERACTION_POINTS.DESK.avatarPosition).toEqual([-0.8, 0, 0.4]);
    const [avatarX] = getOfficeAvatarPosition('DESK');
    const [deskObjectX] = getOfficeObjectPosition('DESK');
    const clearance = Math.abs(avatarX - deskObjectX) - (0.75 + 0.31);
    expect(clearance).toBeGreaterThan(0.25);
  });

  it('exposes all six configured interaction points as semantic controls', () => {
    const tree = OfficeScene(props(vi.fn()));
    const buttons = findElements(tree).filter(({ type }) => type === 'button');
    expect(buttons.map(({ props: buttonProps }) => (buttonProps as { 'aria-label'?: string })['aria-label'])).toEqual([
      'Bandeja de solicitudes',
      'Mesa de expediente',
      'Directorio y turnado',
      'Archivo',
      'Biblioteca normativa',
      'Salida y notificación',
    ]);
  });

  it('adds a ground accent only to the selected 3D station', () => {
    const activeTree = findElements(OfficePointObject({ pointId: 'ARCHIVE', activePoint: 'ARCHIVE', onSelectPoint: vi.fn() }));
    const inactiveTree = findElements(OfficePointObject({ pointId: 'INBOX', activePoint: 'ARCHIVE', onSelectPoint: vi.fn() }));
    expect(activeTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'active-point-marker')).toBe(true);
    expect(inactiveTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'active-point-marker')).toBe(false);
  });

  it('emits the selected interaction point ID', () => {
    vi.useFakeTimers();
    const onSelectPoint = vi.fn();
    const tree = OfficeScene(props(onSelectPoint));
    const button = findElements(tree).find((element) =>
      element.type === 'button' && (element.props as { 'aria-label'?: string })['aria-label'] === 'Archivo',
    );
    expect(button).toBeDefined();
    (button?.props as { onClick: () => void } | undefined)?.onClick();
    vi.advanceTimersByTime(520);
    expect(onSelectPoint).toHaveBeenCalledWith('ARCHIVE');
  });

  it('begins the directed transition before opening the task', () => {
    vi.useFakeTimers();
    const onSelectPoint = vi.fn();
    const onTransitionChange = vi.fn();
    const tree = OfficeScene({ ...props(onSelectPoint), onTransitionChange });
    const button = findElements(tree).find((element) =>
      element.type === 'button' && (element.props as { 'aria-label'?: string })['aria-label'] === 'Archivo',
    );

    (button?.props as { onClick: () => void } | undefined)?.onClick();
    expect(onTransitionChange).toHaveBeenCalledWith(true, 'ARCHIVE');
    expect(onSelectPoint).not.toHaveBeenCalled();
    vi.advanceTimersByTime(520);
    expect(onTransitionChange).toHaveBeenLastCalledWith(false, 'ARCHIVE');
    expect(onSelectPoint).toHaveBeenCalledWith('ARCHIVE');
  });

  it('reopens an already active point immediately when returning from a task', () => {
    const onSelectPoint = vi.fn();
    const tree = OfficeScene(props(onSelectPoint, 'ARCHIVE'));
    const button = findElements(tree).find((element) =>
      element.type === 'button' && (element.props as { 'aria-label'?: string })['aria-label'] === 'Archivo',
    );
    (button?.props as { onClick: () => void } | undefined)?.onClick();
    expect(onSelectPoint).toHaveBeenCalledExactlyOnceWith('ARCHIVE');
  });

  it('disables locked Evaluation stations in the menu and scene object', () => {
    const tree = OfficeScene({ ...props(vi.fn()), availablePoints: ['INBOX'] });
    const routingButton = findElements(tree).find(({ type, props: buttonProps }) => type === 'button' && (buttonProps as { 'aria-label'?: string })['aria-label'] === 'Directorio y turnado');
    expect(routingButton?.props).toMatchObject({ disabled: true, 'aria-disabled': true });
    const routingObject = findElements(OfficePointObject({ pointId: 'AREA_DIRECTORY', activePoint: null, available: false, onSelectPoint: vi.fn() })).find(({ type }) => type === 'group');
    expect(routingObject?.props).toMatchObject({ onClick: undefined });
  });

  it('does not render score or legal expected-answer data', () => {
    const tree = OfficeScene(props(vi.fn()));
    const text = findElements(tree).map(({ props: elementProps }) => String((elementProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).not.toMatch(/score|puntaje|respuesta correcta|fundamento esperado/i);
  });
});

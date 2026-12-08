import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Canvas } from '@react-three/fiber';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import { OfficeEnvironment } from './OfficeEnvironment';
import { OfficePointObject, OfficeScene, type OfficeSceneProps } from './OfficeScene';
import { OfficeHotspots } from './OfficeHotspots';
import { OFFICE_DESK_DIMENSIONS } from './OfficeDesk';
import { getOfficeAvatarPosition, getOfficeCameraPose, getOfficeObjectPosition, getOfficeOverviewAvatarPosition, getOfficeOverviewCameraPose } from './officePresentation';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';
import { InteractionOverlay } from './InteractionOverlay';

vi.mock('@react-three/fiber', () => ({ Canvas: () => null, useFrame: () => undefined, useThree: () => () => undefined }));
afterEach(() => vi.useRealTimers());

function findElements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(findElements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }, string | React.JSXElementConstructor<unknown>>;
  if (element.type === OfficeNavigationHud) return [element, ...findElements(OfficeNavigationHud(element.props as OfficeNavigationHudProps))];
  return [element, ...findElements(element.props.children)];
}

function props(onSelectPoint: OfficeSceneProps['onSelectPoint'], activePoint: OfficeSceneProps['activePoint'] = null): OfficeSceneProps {
  return {
    activePoint,
    transition: false,
    stationStates: Object.fromEntries(INTERACTION_POINT_IDS.map((pointId) => [pointId, { completed: false, unavailableReason: null }])) as OfficeNavigationHudProps['states'],
    onSelectPoint,
    onOpenPoint: vi.fn(),
    avatarAppearance: { presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy' },
    reducedMotion: false,
  };
}

describe('OfficeScene', () => {
  it('names the selected station in its transition status', () => {
    const overlay = findElements(OfficeScene({ ...props(vi.fn(), 'ARCHIVE'), transition: true })).find(({ type }) => type === InteractionOverlay);
    expect(overlay?.props).toMatchObject({ pointLabel: 'Archivo', transitioning: true });
  });

  it('frames the overview closer than the previous wide establishing view', () => {
    const { position, target } = getOfficeOverviewCameraPose();
    const distance = Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]);
    expect(distance).toBeLessThan(Math.hypot(8, 7, 10));
  });

  it('uses the supported percentage shadow mode', () => {
    const canvas = findElements(OfficeScene(props(vi.fn()))).find(({ type }) => type === Canvas);
    expect(canvas?.props).toMatchObject({ shadows: 'percentage' });
  });

  it('places the avatar beside the desk object instead of overlapping it', () => {
    expect(getOfficeAvatarPosition('INBOX')).toEqual([-1.9, 0, 2.75]);
    expect(getOfficeObjectPosition('DESK')).toEqual([-0.1, 0.01, 0.35]);
    expect(getOfficeAvatarPosition('DESK')).toEqual([3.8, 0, 0.35]);
    expect(getOfficeOverviewAvatarPosition()).toEqual([1.8, 0, 2]);
    const [avatarX, , avatarZ] = getOfficeAvatarPosition('DESK');
    const [deskObjectX, , deskObjectZ] = getOfficeObjectPosition('DESK');
    const clearanceX = Math.max(Math.abs(avatarX - deskObjectX) - OFFICE_DESK_DIMENSIONS.tabletop[0] / 2, 0);
    const clearanceZ = Math.max(Math.abs(avatarZ - deskObjectZ) - OFFICE_DESK_DIMENSIONS.tabletop[2] / 2, 0);
    const clearance = Math.hypot(clearanceX, clearanceZ) - 0.31;
    expect(clearance).toBeGreaterThan(0.25);
  });

  it('keeps each avatar landing point clear of its station while hotspots stay inside the room', () => {
    for (const pointId of INTERACTION_POINT_IDS) {
      const [avatarX, , avatarZ] = getOfficeAvatarPosition(pointId);
      const [objectX, , objectZ] = getOfficeObjectPosition(pointId);
      expect(Math.hypot(avatarX - objectX, avatarZ - objectZ), pointId).toBeGreaterThan(0.85);
      expect(Math.abs(objectX), pointId).toBeLessThanOrEqual(4.2);
      expect(Math.abs(objectZ), pointId).toBeLessThanOrEqual(3.7);
    }
  });

  it('frames the full storage fixtures with the avatar beside them', () => {
    for (const pointId of INTERACTION_POINT_IDS) {
      const { position, target } = getOfficeCameraPose(pointId);
      expect(Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]), pointId).toBeGreaterThan(4.5);
    }
    expect(getOfficeAvatarPosition('ARCHIVE')).toEqual([-4.06, 0, -0.95]);
    expect(getOfficeAvatarPosition('LEGAL_LIBRARY')).toEqual([1.9, 0, -1.2]);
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

  it('adds a ground accent only to the selected 3D station and renders floor halos for available stations', () => {
    const activeTree = findElements(OfficePointObject({ pointId: 'ARCHIVE', activePoint: 'ARCHIVE', available: true }));
    const inactiveTree = findElements(OfficePointObject({ pointId: 'INBOX', activePoint: 'ARCHIVE', available: true }));
    const unavailableTree = findElements(OfficePointObject({ pointId: 'LEGAL_LIBRARY', activePoint: null, available: false }));
    expect(activeTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'active-point-marker')).toBe(true);
    expect(inactiveTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'active-point-marker')).toBe(false);
    expect(activeTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'station-halo-ring')).toBe(true);
    expect(unavailableTree.some(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'station-halo-ring')).toBe(false);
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

  it('keeps every 3D hotspot callback tied to its stable ID after visual relocation', () => {
    for (const pointId of INTERACTION_POINT_IDS) {
      const onSelectPoint = vi.fn();
      const hotspot = findElements(OfficeHotspots({ activePoint: null, onSelectPoint })).find(({ type, props: groupProps }) =>
        type === 'group' && (groupProps as { name?: string }).name === pointId,
      );
      expect(hotspot?.props).toMatchObject({ position: getOfficeObjectPosition(pointId) });
      (hotspot?.props as { onClick: (event: { stopPropagation: () => void }) => void }).onClick({ stopPropagation: vi.fn() });
      expect(onSelectPoint).toHaveBeenCalledExactlyOnceWith(pointId);
    }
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

  it('keeps locked Evaluation destinations selectable so their status can be explained', () => {
    const testProps = props(vi.fn());
    const tree = OfficeScene({
      ...testProps,
      activePoint: 'AREA_DIRECTORY',
      availablePoints: ['INBOX'],
      stationStates: { ...testProps.stationStates, AREA_DIRECTORY: { completed: false, unavailableReason: 'Completa primero Recepción.' } },
    });
    const routingButton = findElements(tree).find(({ type, props: buttonProps }) => type === 'button' && (buttonProps as { 'aria-label'?: string })['aria-label'] === 'Directorio y turnado');
    expect(routingButton?.props).not.toHaveProperty('disabled');
    const routingHotspot = findElements(OfficeHotspots({ activePoint: null, availablePoints: ['INBOX'], onSelectPoint: vi.fn() })).find(({ type, props: groupProps }) =>
      type === 'group' && (groupProps as { name?: string }).name === 'AREA_DIRECTORY',
    );
    expect(typeof (routingHotspot?.props as { onClick?: unknown }).onClick).toBe('function');
    expect(findElements(tree).some(({ props: itemProps }) => String((itemProps as { children?: ReactNode }).children).includes('Completa primero Recepción.'))).toBe(true);
  });

  it('does not render score or legal expected-answer data', () => {
    const tree = OfficeScene(props(vi.fn()));
    const text = findElements(tree).map(({ props: elementProps }) => String((elementProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).not.toMatch(/score|puntaje|respuesta correcta|fundamento esperado/i);
  });

  it('uses neutral uniform halo and pending HUD labels in Evaluation neutralStatus mode', () => {
    const testProps = props(vi.fn());
    const tree = OfficeScene({
      ...testProps,
      neutralStatus: true,
      stationStates: {
        ...testProps.stationStates,
        INBOX: { completed: true, unavailableReason: null },
        AREA_DIRECTORY: { completed: false, unavailableReason: null },
      },
    });
    const buttons = findElements(tree).filter(({ type }) => type === 'button');
    const inboxButton = buttons.find(({ props: buttonProps }) => (buttonProps as { 'aria-label'?: string })['aria-label'] === 'Bandeja de solicitudes');
    const routingButton = buttons.find(({ props: buttonProps }) => (buttonProps as { 'aria-label'?: string })['aria-label'] === 'Directorio y turnado');
    expect((inboxButton?.props as Record<string, unknown>)['data-availability']).toBe('registered');
    expect((routingButton?.props as Record<string, unknown>)['data-availability']).toBe('pending');
    const neutralHalo = findElements(OfficePointObject({ pointId: 'INBOX', activePoint: null, available: true, completed: true, neutralStatus: true }))
      .find(({ type, props: itemProps }) => type === 'mesh' && (itemProps as { name?: string }).name === 'station-halo-ring');
    const material = findElements(neutralHalo).find(({ type }) => type === 'meshBasicMaterial');
    expect((material?.props as { color?: string } | undefined)?.color).toBe('#f4c24d');
  });

  it('renders an animated institutional wall clock and dynamic window light rays in OfficeEnvironment', () => {
    const markup = renderToStaticMarkup(<OfficeEnvironment animated />);
    expect(markup).toContain('name="institutional-wall-clock"');
    expect(markup).toContain('name="clock-minute-hand"');
    expect(markup).toContain('name="clock-second-hand"');
    expect(markup).toContain('name="afternoon-window-rays"');
  });
});

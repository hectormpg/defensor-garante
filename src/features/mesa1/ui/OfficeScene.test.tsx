import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { OfficeScene, type OfficeSceneProps } from './OfficeScene';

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

  it('does not render score or legal expected-answer data', () => {
    const tree = OfficeScene(props(vi.fn()));
    const text = findElements(tree).map(({ props: elementProps }) => String((elementProps as { children?: ReactNode }).children ?? '')).join(' ');
    expect(text).not.toMatch(/score|puntaje|respuesta correcta|fundamento esperado/i);
  });
});

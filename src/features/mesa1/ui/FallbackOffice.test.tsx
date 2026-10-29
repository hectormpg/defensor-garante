import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { FallbackOffice } from './FallbackOffice';
import { OfficeScene, type OfficeSceneProps } from './OfficeScene';

vi.mock('@react-three/fiber', () => ({ Canvas: () => null }));

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode }>;
  return [element, ...elements(element.props.children)];
}

const avatarAppearance: OfficeSceneProps['avatarAppearance'] = { presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy' };

describe('FallbackOffice', () => {
  it('offers the same six named interaction points as the 3D office', () => {
    const fallback = elements(FallbackOffice({ activePoint: null, onSelectPoint: vi.fn() }));
    const scene = elements(OfficeScene({ activePoint: null, transition: false, reducedMotion: true, avatarAppearance, onSelectPoint: vi.fn() }));
    const fallbackIds = fallback.filter(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id']).map(({ props }) => (props as { 'data-point-id': string })['data-point-id']);
    const sceneLabels = scene.filter(({ type }) => type === 'button').map(({ props }) => (props as { 'aria-label': string })['aria-label']);
    expect(fallbackIds).toHaveLength(6);
    expect(fallbackIds).toEqual(['INBOX', 'DESK', 'AREA_DIRECTORY', 'ARCHIVE', 'LEGAL_LIBRARY', 'OUTPUT']);
    expect(sceneLabels).toEqual(['Bandeja de solicitudes', 'Mesa de expediente', 'Directorio y turnado', 'Archivo', 'Biblioteca normativa', 'Salida y notificación']);
  });

  it('emits the same typed point ID through the fallback menu', () => {
    const onSelectPoint = vi.fn();
    const tree = elements(FallbackOffice({ activePoint: 'ARCHIVE', onSelectPoint }));
    const button = tree.find(({ type, props }) => type === 'button' && (props as { 'data-point-id'?: string })['data-point-id'] === 'ARCHIVE');
    (button?.props as { onClick: () => void }).onClick();
    expect(onSelectPoint).toHaveBeenCalledWith('ARCHIVE');
  });

  it('visually marks the selected station in the 2D fallback map', () => {
    const tree = elements(FallbackOffice({ activePoint: 'ARCHIVE', onSelectPoint: vi.fn() }));
    const selectedZone = tree.find(({ type, props }) =>
      type === 'div' && (props as { className?: string }).className?.includes('mesa1-map__zone--archive'),
    );
    expect((selectedZone?.props as { className?: string }).className).toContain('is-active');
  });
});

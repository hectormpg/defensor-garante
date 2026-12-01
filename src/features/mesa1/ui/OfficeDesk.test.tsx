import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { RoundedBox } from '@react-three/drei';
import { OfficeDesk } from './OfficeDesk';

function findElements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(findElements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode; name?: string }, string | React.JSXElementConstructor<unknown>>;
  return [element, ...findElements(element.props.children)];
}

describe('OfficeDesk', () => {
  it('composes the approved wooden desk with its lamp, folders, and documents in real 3D geometry', () => {
    const elements = findElements(OfficeDesk());
    const namedMeshes = elements
      .filter(({ type, props }) => (type === 'mesh' || type === RoundedBox) && Boolean((props as { name?: string }).name))
      .map(({ props }) => (props as { name: string }).name);

    expect(namedMeshes).toEqual(expect.arrayContaining([
      'desk-top',
      'desk-front-panel',
      'desk-drawer-frame-top',
      'desk-drawer-frame-bottom',
      'desk-drawer-frame-left',
      'desk-drawer-frame-right',
      'desk-lamp-base',
      'desk-lamp-stem',
      'desk-lamp-shade',
      'desk-folder-stack',
      'desk-document-sheet',
    ]));
    expect(elements.filter(({ type }) => type === 'mesh' || type === RoundedBox).length).toBeGreaterThan(20);
    expect(elements.some(({ type }) => type === 'boxGeometry')).toBe(true);
    expect(elements.some(({ type }) => type === 'cylinderGeometry')).toBe(true);
    expect(elements.some(({ type }) => type === 'coneGeometry')).toBe(true);
    expect(namedMeshes.join(' ')).not.toMatch(/shield|crest|logo/i);
  });

  it('uses the approved broad tabletop proportions for the central desk', () => {
    const top = findElements(OfficeDesk()).find(({ type, props }) =>
      type === RoundedBox && (props as { name?: string }).name === 'desk-top',
    );
    expect(top?.props).toMatchObject({ args: [2.15, 0.14, 1.4], radius: 0.035 });
  });
});

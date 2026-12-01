import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { StylizedAvatar, type StylizedAvatarProps } from './StylizedAvatar';

function elements(node: ReactNode): React.ReactElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<{ children?: ReactNode; position?: readonly number[] }>;
  return [element, ...elements(element.props.children)];
}

const appearance: StylizedAvatarProps['appearance'] = {
  presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy',
};

describe('StylizedAvatar', () => {
  it('includes separate institutional trousers and floor-level shoes', () => {
    const tree = elements(StylizedAvatar({ appearance, activePoint: 'DESK' }));
    const legs = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'AvatarLimb' && (props as { color?: string }).color === '#c9b48e');
    const shoes = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && (props as { position?: readonly number[] }).position?.[1] === 0.105);
    expect(legs).toHaveLength(2);
    expect(shoes).toHaveLength(2);
  });

  it('has a neutral face, a shaped head, recognizable arms and visible hands', () => {
    const tree = elements(StylizedAvatar({ appearance, activePoint: null }));
    const eyes = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && (props as { color?: string }).color === '#292722');
    const head = tree.some(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && (props as { position?: readonly number[] }).position?.[1] === 1.42);
    const hands = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && (props as { position?: readonly number[] }).position?.[1] === 0.59);
    const arms = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'AvatarLimb' && (props as { color?: string }).color === '#17334a');
    expect(eyes).toHaveLength(2);
    expect(head).toBe(true);
    expect(hands).toHaveLength(2);
    expect(arms).toHaveLength(4);
  });
});

import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { StylizedAvatar, type StylizedAvatarProps } from './StylizedAvatar';

interface ElementProps {
  readonly children?: ReactNode;
  readonly position?: readonly number[];
  readonly name?: string;
  readonly color?: string;
  readonly scale?: readonly number[];
}

function elements(node: ReactNode): React.ReactElement<ElementProps>[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement(node)) return [];
  const element = node as React.ReactElement<ElementProps>;
  return [element, ...elements(element.props.children)];
}

const appearance: StylizedAvatarProps['appearance'] = {
  presentation: 'woman', skinTone: 'medium', hair: 'curly', outfit: 'navy',
};

describe('StylizedAvatar', () => {
  it('organizes legs and arms around articulated hip and shoulder pivots', () => {
    const tree = elements(StylizedAvatar({ appearance, activePoint: 'DESK' }));
    const hipPivots = tree.filter(({ type, props }) => type === 'group' && (props.name === 'left-leg-pivot' || props.name === 'right-leg-pivot'));
    const shoulderPivots = tree.filter(({ type, props }) => type === 'group' && (props.name === 'left-arm-pivot' || props.name === 'right-arm-pivot'));
    const torsoPivot = tree.some(({ type, props }) => type === 'group' && props.name === 'torso-pivot');
    const headPivot = tree.some(({ type, props }) => type === 'group' && props.name === 'head-pivot' && props.position?.[1] === 1.42);
    const legs = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'AvatarLimb' && (props as { color?: string }).color === '#c9b48e');
    const shoes = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && props.position?.[1] === -0.675);

    expect(hipPivots).toHaveLength(2);
    expect(shoulderPivots).toHaveLength(2);
    expect(torsoPivot).toBe(true);
    expect(headPivot).toBe(true);
    expect(legs).toHaveLength(2);
    expect(shoes).toHaveLength(2);
  });

  it('has a neutral face, a shaped head, recognizable arms and visible hands', () => {
    const tree = elements(StylizedAvatar({ appearance, activePoint: null }));
    const eyes = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && (props as { color?: string }).color === '#292722');
    const head = tree.some(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && props.position?.[1] === 0 && (props as { scale?: readonly number[] }).scale?.[1] === 0.275);
    const hands = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'Ellipsoid' && props.position?.[1] === -0.69);
    const arms = tree.filter(({ type, props }) => typeof type === 'function' && type.name === 'AvatarLimb' && (props as { color?: string }).color === '#17334a');
    expect(eyes).toHaveLength(2);
    expect(head).toBe(true);
    expect(hands).toHaveLength(2);
    expect(arms).toHaveLength(4);
  });
});

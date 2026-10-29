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
  it('includes a pair of legs that reach the office floor', () => {
    const meshes = elements(StylizedAvatar({ appearance, activePoint: 'DESK' }))
      .filter(({ type, props }) => type === 'mesh' && (props as { position?: readonly number[] }).position?.[1] === 0.31);
    expect(meshes).toHaveLength(2);
  });
});

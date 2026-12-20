/* eslint-disable */

import { describe, expect, it, test } from 'vitest';

export interface Point {
  /** Horizontal position. */
  x: number;
}
export interface Size {
  /** Width in pixels. */
  width: number;
}

export function first() {
  return 1;
}
export function second() {
  return 2;
}

export const one = () => 1;
export const two = () => 2;

export function useRange(useState: (n: number) => [number]) {
  const [start] = useState(0);
  const [end] = useState(10);
  const width = end - start;
  const center = start + width / 2;

  return center;
}

describe('numbers', () => {
  it('starts at one', () => {
    expect(first()).toBe(1);
  });
  test('ends at two', () => {
    expect(second()).toBe(2);
  });
});
describe('arrows', () => {
  it('returns successive numbers', () => {
    expect(two() - one()).toBe(1);
  });
});

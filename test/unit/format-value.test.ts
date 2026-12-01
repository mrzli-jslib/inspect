import { describe, expect, it } from 'vitest';

import { formatValue } from '../../src/format-value';

function createCircular(): Record<string, unknown> {
  const circular: Record<string, unknown> = {};
  circular['self'] = circular;
  return circular;
}

describe('format-value', () => {
  describe('formatValue()', () => {
    interface Example {
      readonly description: string;
      readonly input: unknown;
      readonly expected: string;
    }

    const EXAMPLES: readonly Example[] = [
      { description: 'quotes a string', input: 'multiply', expected: '"multiply"' },
      { description: 'shows a number', input: 42, expected: '42' },
      { description: 'shows a bigint', input: 10n, expected: '10' },
      { description: 'shows a boolean', input: false, expected: 'false' },
      { description: 'shows undefined', input: undefined, expected: 'undefined' },
      // oxlint-disable-next-line unicorn/no-null
      { description: 'shows null', input: null, expected: 'null' },
      { description: 'shows a symbol', input: Symbol('tag'), expected: 'Symbol(tag)' },
      { description: 'shows an object as JSON', input: { id: 1 }, expected: '{"id":1}' },
      { description: 'shows an array as JSON', input: [1, 'b'], expected: '[1,"b"]' },
      { description: 'shows a function as a placeholder', input: () => 1, expected: '[function]' },
      {
        description: 'formats an object with a null prototype',
        input: Object.assign(Object.create(null), { id: 1 }),
        expected: '{"id":1}',
      },
      {
        description: 'replaces an object that JSON cannot represent',
        input: createCircular(),
        expected: '[object]',
      },
      {
        description: 'replaces an object that JSON turns into nothing',
        input: { toJSON: () => undefined },
        expected: '[object]',
      },
      {
        description: 'replaces an object with a BigInt value',
        input: { id: 1n },
        expected: '[object]',
      },
      {
        description: 'keeps a value of exactly 50 characters',
        input: 'a'.repeat(48),
        expected: `"${'a'.repeat(48)}"`,
      },
      {
        description: 'truncates a long string',
        input: 'a'.repeat(100),
        expected: `"${'a'.repeat(49)}…`,
      },
      {
        // The emoji is two code units, and the cut would fall between them.
        description: 'does not split a surrogate pair when truncating',
        input: `${'a'.repeat(48)}😀${'b'.repeat(10)}`,
        expected: `"${'a'.repeat(48)}…`,
      },
      {
        description: 'keeps a surrogate pair that ends before the cut',
        input: `${'a'.repeat(46)}😀${'b'.repeat(10)}`,
        expected: `"${'a'.repeat(46)}😀b…`,
      },
    ];

    for (const { description, input, expected } of EXAMPLES) {
      it(description, () => {
        const actual = formatValue(input);
        expect(actual).toBe(expected);
      });
    }

    it('truncates a long object', () => {
      const actual = formatValue({ text: 'a'.repeat(100) });
      expect(actual).toBe(`{"text":"${'a'.repeat(41)}…`);
      expect(actual).toHaveLength(51);
    });
  });
});

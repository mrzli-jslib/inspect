import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import { formatValue } from '../../src/format-value';
import { createErrorWithThrowingMessage, createRevokedProxy, CustomError } from './test-values';

function createCircular(): Record<string, unknown> {
  const circular: Record<string, unknown> = {};
  circular['self'] = circular;
  return circular;
}

function createThrowingGetterObject(): object {
  return {
    get id(): number {
      throw new Error('getter');
    },
  };
}

function createErrorWithName(name: unknown): Error {
  const error = new Error();
  Object.defineProperty(error, 'name', { value: name });
  return error;
}

class ThrowingSizeMap extends Map<unknown, unknown> {
  public override get size(): number {
    throw new Error('size');
  }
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
        description: 'shows an error as name and message',
        input: new Error('boom'),
        expected: 'Error: boom',
      },
      {
        description: 'shows an error subclass with its own name',
        input: new TypeError('bad'),
        expected: 'TypeError: bad',
      },
      {
        description: 'shows a custom error by its name property',
        input: new CustomError('oops'),
        expected: 'CustomError: oops',
      },
      {
        description: 'shows an error without a message as its name',
        input: new Error(),
        expected: 'Error',
      },
      {
        description: 'shows an error whose name is not a string as Error',
        input: createErrorWithName(Symbol('tag')),
        expected: 'Error',
      },
      {
        description: 'shows an error whose name is undefined as Error',
        input: createErrorWithName(undefined),
        expected: 'Error',
      },
      {
        description: 'replaces an error whose message cannot be read',
        input: createErrorWithThrowingMessage(),
        expected: '[object]',
      },
      {
        description: 'shows a map as its size',
        input: new Map([
          [1, 'a'],
          [2, 'b'],
        ]),
        expected: 'Map(2)',
      },
      {
        description: 'shows an error from another realm with its name and message',
        input: runInNewContext('new Error("boom")'),
        expected: 'Error: boom',
      },
      {
        description: 'shows an object that sets its toStringTag to Error as an error named Error',
        input: { [Symbol.toStringTag]: 'Error', message: 'boom' },
        expected: 'Error: boom',
      },
      { description: 'shows an empty map', input: new Map(), expected: 'Map(0)' },
      { description: 'shows a set as its size', input: new Set([1, 2, 3]), expected: 'Set(3)' },
      {
        description: 'replaces a revoked proxy',
        input: createRevokedProxy(),
        expected: '[object]',
      },
      {
        // `size` checks that its receiver is a real `Map`, so it throws on the proxy.
        description: 'replaces a proxied map whose size cannot be read',
        input: new Proxy(new Map(), {}),
        expected: '[object]',
      },
      {
        description: 'replaces a map whose size getter throws',
        input: new ThrowingSizeMap(),
        expected: '[object]',
      },
      {
        description: 'replaces an object whose getter throws',
        input: createThrowingGetterObject(),
        expected: '[object]',
      },
      {
        description: 'replaces an object whose toJSON throws',
        input: {
          toJSON: () => {
            throw new Error('toJSON');
          },
        },
        expected: '[object]',
      },
      {
        description: 'shows a symbol without a description',
        input: Symbol(),
        expected: 'Symbol()',
      },
      {
        description: 'truncates a long error message',
        input: new Error('a'.repeat(100)),
        expected: `Error: ${'a'.repeat(43)}…`,
      },
      {
        description: 'does not split a surrogate pair in an error message',
        input: new Error(`${'a'.repeat(42)}😀${'b'.repeat(10)}`),
        expected: `Error: ${'a'.repeat(42)}…`,
      },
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

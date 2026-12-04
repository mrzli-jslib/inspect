import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import { isError } from '../../src/is-error';
import { createRevokedProxy, CustomError } from './test-values';

describe('is-error', () => {
  describe('isError()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: unknown;
        readonly expected: boolean;
      }

      const EXAMPLES: readonly Example[] = [
        { description: 'accepts an error', input: new Error('boom'), expected: true },
        { description: 'accepts an error subclass', input: new TypeError('bad'), expected: true },
        { description: 'accepts a custom error', input: new CustomError('oops'), expected: true },
        {
          description: 'accepts an error that changes its toStringTag',
          input: Object.defineProperty(new Error('boom'), Symbol.toStringTag, { value: 'Custom' }),
          expected: true,
        },
        {
          description: 'accepts an error from another realm',
          input: runInNewContext('new Error("boom")'),
          expected: true,
        },
        {
          description: 'accepts an error subclass from another realm',
          input: runInNewContext('new RangeError("bad")'),
          expected: true,
        },
        {
          description: 'accepts an object that sets its toStringTag to Error',
          input: { [Symbol.toStringTag]: 'Error' },
          expected: true,
        },
        { description: 'rejects a plain object', input: { message: 'boom' }, expected: false },
        { description: 'rejects a string', input: 'boom', expected: false },
        { description: 'rejects undefined', input: undefined, expected: false },
        {
          description: 'rejects an object from another realm that is not an error',
          input: runInNewContext('({ message: "boom" })'),
          expected: false,
        },
      ];

      for (const { description, input, expected } of EXAMPLES) {
        it(description, () => {
          const actual = isError(input);
          expect(actual).toBe(expected);
        });
      }
    });

    describe('throws', () => {
      it('throws for a revoked proxy', () => {
        const call = (): void => {
          isError(createRevokedProxy());
        };
        expect(call).toThrow(TypeError);
      });
    });
  });
});

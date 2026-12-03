import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import { errorMessageOf } from '../../src/error-message-of';
import { createErrorWithThrowingMessage, createRevokedProxy, CustomError } from './test-values';

function createErrorWithMessage(message: unknown): Error {
  const error = new Error();
  Object.defineProperty(error, 'message', { value: message });
  return error;
}

describe('error-message-of', () => {
  describe('errorMessageOf()', () => {
    interface Example {
      readonly description: string;
      readonly input: unknown;
      readonly expected: string;
    }

    const EXAMPLES: readonly Example[] = [
      {
        description: 'gives the message of an error',
        input: new Error('Not found'),
        expected: 'Not found',
      },
      {
        description: 'gives the message of an error subclass without its name',
        input: new TypeError('bad'),
        expected: 'bad',
      },
      {
        description: 'gives the message of a custom error without its name',
        input: new CustomError('oops'),
        expected: 'oops',
      },
      {
        description: 'gives the own message of an aggregate error, not those of its errors',
        input: new AggregateError([new Error('inner')], 'All failed'),
        expected: 'All failed',
      },
      {
        description: 'gives the message of a proxied error',
        input: new Proxy(new Error('inner'), {}),
        expected: 'inner',
      },
      {
        description: 'keeps a long error message in full',
        input: new Error('a'.repeat(100)),
        expected: 'a'.repeat(100),
      },
      {
        description: 'gives the name of an error without a message',
        input: new Error(),
        expected: 'Error',
      },
      {
        description: 'gives the name of an error subclass without a message',
        input: new TypeError(),
        expected: 'TypeError',
      },
      {
        description: 'gives the name of an aggregate error without a message',
        input: new AggregateError([new Error('inner')]),
        expected: 'AggregateError',
      },
      {
        description: 'formats an error whose message is not a string',
        input: createErrorWithMessage(42),
        expected: 'Error: 42',
      },
      {
        description: 'replaces an error whose message cannot be read',
        input: createErrorWithThrowingMessage(),
        expected: '[object]',
      },
      {
        description: 'gives the message of an error from another realm',
        input: runInNewContext('new Error("boom")'),
        expected: 'boom',
      },
      {
        description: 'gives the name of an error without a message from another realm',
        input: runInNewContext('new TypeError()'),
        expected: 'TypeError',
      },
      {
        description: 'gives a string without quotes',
        input: 'Network down',
        expected: 'Network down',
      },
      {
        description: 'keeps a long string in full',
        input: 'a'.repeat(100),
        expected: 'a'.repeat(100),
      },
      { description: 'quotes an empty string', input: '', expected: '""' },
      { description: 'shows a number', input: 42, expected: '42' },
      { description: 'shows undefined', input: undefined, expected: 'undefined' },
      // oxlint-disable-next-line unicorn/no-null
      { description: 'shows null', input: null, expected: 'null' },
      { description: 'shows a symbol', input: Symbol('tag'), expected: 'Symbol(tag)' },
      { description: 'shows an object as JSON', input: { code: 42 }, expected: '{"code":42}' },
      {
        description: 'shows an object with a message that is not an error as JSON',
        input: { message: 'boom' },
        expected: '{"message":"boom"}',
      },
      {
        description: 'shows an object without a prototype',
        input: Object.create(null),
        expected: '{}',
      },
      {
        description: 'shows an object whose toString throws',
        input: {
          toString: () => {
            throw new Error('toString');
          },
        },
        expected: '{}',
      },
      {
        description: 'replaces a revoked proxy',
        input: createRevokedProxy(),
        expected: '[object]',
      },
      {
        description: 'truncates the text of a long value without a message',
        input: { text: 'a'.repeat(100) },
        expected: `{"text":"${'a'.repeat(41)}…`,
      },
    ];

    it('does not throw for an object that sets its toStringTag to Error', () => {
      const lookAlike = { [Symbol.toStringTag]: 'Error', message: 'boom' };
      expect(() => errorMessageOf(lookAlike)).not.toThrow();
    });

    for (const { description, input, expected } of EXAMPLES) {
      it(description, () => {
        const actual = errorMessageOf(input);
        expect(actual).toBe(expected);
      });
    }
  });
});

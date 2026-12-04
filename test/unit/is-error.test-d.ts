import { describe, expectTypeOf, it } from 'vitest';

import { isError, type ErrorLike } from '../../src/is-error';

describe('is-error', () => {
  describe('isError()', () => {
    it('narrows to an error-like value', () => {
      expectTypeOf(isError).guards.toEqualTypeOf<ErrorLike>();
    });
  });

  describe('ErrorLike', () => {
    it('leaves the name and the message unknown', () => {
      type ActualName = ErrorLike['name'];
      type ActualMessage = ErrorLike['message'];
      expectTypeOf<ActualName>().toBeUnknown();
      expectTypeOf<ActualMessage>().toBeUnknown();
    });

    it('accepts an object with neither field', () => {
      expectTypeOf({}).toExtend<ErrorLike>();
    });
  });
});

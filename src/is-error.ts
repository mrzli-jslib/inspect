/**
 * What an `Error` or an object that looks like one carries. An object that only
 * sets its `Symbol.toStringTag` to `'Error'` has neither field, and a field can
 * hold any value at runtime, so both are `unknown`.
 */
export interface ErrorLike {
  readonly name?: unknown;
  readonly message?: unknown;
}

/**
 * Tells whether a value is an `Error`, also one from another realm, such as a
 * `vm` context or an iframe. The value counts when it is an `instanceof Error`
 * of this realm, which keeps a subclass that changes its `Symbol.toStringTag`,
 * or when `Object.prototype.toString` calls it `[object Error]`, which an
 * error of another realm answers. An object that sets its `Symbol.toStringTag`
 * to `'Error'` counts too.
 *
 * @throws {TypeError} For a value on which either test throws, such as a
 * revoked `Proxy`.
 *
 * @param value The value to test. It can be of any type.
 * @returns Whether `value` is an `Error` or looks like one.
 */
export function isError(value: unknown): value is ErrorLike {
  return value instanceof Error || Object.prototype.toString.call(value) === '[object Error]';
}

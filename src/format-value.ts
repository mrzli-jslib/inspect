import { isError, type ErrorLike } from './is-error';

const MAX_LENGTH = 50;
const ELLIPSIS = '…';
const DEFAULT_ERROR_NAME = 'Error';
const OBJECT_PLACEHOLDER = '[object]';
const FUNCTION_PLACEHOLDER = '[function]';
const HIGH_SURROGATE_START = 0xd800;
const HIGH_SURROGATE_END = 0xdbff;

/**
 * Formats a value as a short text for a message, such as an error message.
 * Strings are quoted, with escapes as in JSON. An `Error`, including a
 * subclass, an error from another realm such as a `vm` context or an iframe,
 * and an object whose `Symbol.toStringTag` is `'Error'`, is shown as
 * `<name>: <message>`, or as just the name when the message is empty. A name
 * that is not a string is shown as `Error`. An error from another realm whose
 * `Symbol.toStringTag` is not `'Error'`, such as a `DOMException` from an
 * iframe, is not recognized and is shown as JSON. A `Map` is shown as
 * `Map(<size>)` and a `Set` as `Set(<size>)`. Other objects and arrays are
 * shown as JSON. A function is shown as `[function]`, and an object that cannot be read or turned into
 * JSON, such as a revoked `Proxy`, one whose getter throws, or one with a
 * circular reference or a `BigInt` value, is shown as `[object]`. Any other
 * value is shown with `String`.
 * A result longer than 50 UTF-16 code units is cut to at most 50, never inside
 * a surrogate pair, and ends with `…`. The function never throws.
 *
 * @param value The value to format. It can be of any type.
 * @returns The text for `value`.
 *
 * @example
 * formatValue('multiply'); // '"multiply"'
 * formatValue({ id: 1 }); // '{"id":1}'
 * formatValue(new TypeError('bad')); // 'TypeError: bad'
 * formatValue(new Map([[1, 2]])); // 'Map(1)'
 * formatValue(() => 1); // '[function]'
 * formatValue(undefined); // 'undefined'
 * formatValue('a'.repeat(100)); // '"' + 'a'.repeat(49) + '…'
 */
export function formatValue(value: unknown): string {
  return truncate(formatUntruncated(value));
}

function formatUntruncated(value: unknown): string {
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }

  // `typeof null` is 'object', and `String(null)` is the right output for it.
  if (typeof value === 'object' && value !== null) {
    return formatObject(value);
  }

  // `String` on a function shows its source, which is long and rarely useful.
  if (typeof value === 'function') {
    return FUNCTION_PLACEHOLDER;
  }

  return String(value);
}

// Any step on an object may throw: `isError` on a revoked `Proxy`, a getter
// such as `size`, `name` or `message`, a `toJSON` method, or `JSON.stringify`
// itself on a circular reference or a `BigInt`. One `try` covers them all.
function formatObject(value: object): string {
  try {
    return formatReadableObject(value);
  } catch {
    return OBJECT_PLACEHOLDER;
  }
}

// `instanceof` checks the prototype chain of this realm, so a `Map` or `Set`
// from another realm, such as a `vm` context or an iframe, is shown as JSON.
// An `Error` from another realm is recognized by `isError`.
function formatReadableObject(value: object): string {
  if (isError(value)) {
    return formatError(value);
  }

  if (value instanceof Map) {
    return `Map(${value.size})`;
  }

  if (value instanceof Set) {
    return `Set(${value.size})`;
  }

  // `JSON.stringify` returns `undefined` for some values despite its type.
  return JSON.stringify(value) ?? OBJECT_PLACEHOLDER;
}

// A name that is not a string, such as a missing one on an object that only
// sets its `Symbol.toStringTag`, shows as `Error`.
function formatError(error: ErrorLike): string {
  const { name, message } = error;
  const nameText = typeof name === 'string' ? name : DEFAULT_ERROR_NAME;
  const messageText = String(message);
  return messageText === '' ? nameText : `${nameText}: ${messageText}`;
}

function truncate(text: string): string {
  if (text.length <= MAX_LENGTH) {
    return text;
  }

  // Lengths count UTF-16 code units, so a cut after a high surrogate would split a pair.
  const lastUnit = text.charCodeAt(MAX_LENGTH - 1);
  const isCutInPair = lastUnit >= HIGH_SURROGATE_START && lastUnit <= HIGH_SURROGATE_END;
  const end = isCutInPair ? MAX_LENGTH - 1 : MAX_LENGTH;
  return `${text.slice(0, end)}${ELLIPSIS}`;
}

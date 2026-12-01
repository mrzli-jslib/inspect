const MAX_LENGTH = 50;
const ELLIPSIS = '…';
const OBJECT_PLACEHOLDER = '[object]';
const FUNCTION_PLACEHOLDER = '[function]';
const HIGH_SURROGATE_START = 0xd800;
const HIGH_SURROGATE_END = 0xdbff;

/**
 * Formats a value as a short text for a message, such as an error message.
 * Strings are quoted, with escapes as in JSON. Objects and arrays are shown as
 * JSON. A function is shown as `[function]`, and an object that cannot be
 * turned into JSON, such as one with a circular reference or a `BigInt`
 * value, is shown as `[object]`. Any other value is shown with `String`.
 * A result longer than 50 UTF-16 code units is cut to at most 50, never inside
 * a surrogate pair, and ends with `…`. The function never throws.
 *
 * @param value The value to format. It can be of any type.
 * @returns The text for `value`.
 * @example
 * formatValue('multiply'); // '"multiply"'
 * formatValue({ id: 1 }); // '{"id":1}'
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
    return stringifyObject(value);
  }

  // `String` on a function shows its source, which is long and rarely useful.
  if (typeof value === 'function') {
    return FUNCTION_PLACEHOLDER;
  }

  return String(value);
}

function stringifyObject(value: object): string {
  try {
    // `JSON.stringify` returns `undefined` for some values despite its type.
    return JSON.stringify(value) ?? OBJECT_PLACEHOLDER;
  } catch {
    return OBJECT_PLACEHOLDER;
  }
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

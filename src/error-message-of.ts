import { formatValue } from './format-value';

/**
 * Gives the message of a value that a `catch` or a rejected promise gave, for
 * a message shown to a person. An `Error`, including a subclass such as
 * `TypeError` or `AggregateError`, gives its `message`, and a string gives
 * itself, both in full and without quotes. When that text is empty, or the
 * message is not a string or cannot be read, the result is the short text that
 * `formatValue` gives for the value, such as the name of an `Error` without a
 * message. Any other value gives that text too. An `Error` is recognized with
 * `instanceof`, as in
 * `formatValue`, so one from another realm, such as a `vm` context or an
 * iframe, counts as any other object. Neither an error's `cause` nor an
 * `AggregateError`'s `errors` is read. The function never throws.
 *
 * @param value The value that a `catch` or a rejected promise gave. It can be
 * of any type.
 * @returns The message for `value`.
 *
 * @example
 * errorMessageOf(new Error('Not found')); // 'Not found'
 * errorMessageOf(new TypeError()); // 'TypeError'
 * errorMessageOf('Network down'); // 'Network down'
 * errorMessageOf({ code: 42 }); // '{"code":42}'
 * errorMessageOf(undefined); // 'undefined'
 */
export function errorMessageOf(value: unknown): string {
  const message = messageText(value);
  return message === '' ? formatValue(value) : message;
}

// The text that a value carries as its message, or '' when it carries none,
// because an empty message says nothing to a person either.
function messageText(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  // `instanceof` throws on a revoked `Proxy`, and a `message` getter may throw.
  // `formatValue` shows such a value, as it shows any value without a message.
  try {
    return value instanceof Error ? stringMessage(value) : '';
  } catch {
    return '';
  }
}

// `message` can hold any value at runtime, despite its type.
function stringMessage(error: Error): string {
  const message: unknown = error.message;
  return typeof message === 'string' ? message : '';
}

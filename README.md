# Inspect

Turns any value into safe text for messages.

## Usage

```ts
import { formatValue } from '@mrzli-jslib/inspect';

const value: unknown = JSON.parse('"7"');
throw new Error(`'value' must be a number, got ${formatValue(value)}`);
```

```ts
import { errorMessageOf } from '@mrzli-jslib/inspect';

try {
  await save(trade);
} catch (error) {
  setStatus(`Not saved: ${errorMessageOf(error)}`);
}
```

## API

### `formatValue`

Formats a value as a short text for a message, such as an error message. It never throws, whatever the value is.

- A string is shown in double quotes, with escapes as in JSON.
- An `Error`, including a subclass and an error from another realm, such as a `vm` context or an iframe, or an object whose `Symbol.toStringTag` is `'Error'`, is shown as `<name>: <message>`, such as `Error: boom` or `TypeError: bad`. When the message is empty, only the name is shown. When the name is not a string, as on an object that only sets its `Symbol.toStringTag`, it is shown as `Error`. An error from another realm whose `Symbol.toStringTag` is not `'Error'`, such as a `DOMException` from an iframe, is not recognized and is shown as JSON.
- A `Map` is shown as `Map(<size>)` and a `Set` as `Set(<size>)`, such as `Map(2)`.
- Any other object or array is shown as JSON.
- A function is shown as `[function]`.
- An object that cannot be read or turned into JSON, such as a revoked `Proxy`, one whose getter throws, or one with a circular reference or a `BigInt` value, is shown as `[object]`.
- Any other value, such as a number, `null`, `undefined` or a symbol, is shown with `String`.
- A result longer than 50 UTF-16 code units is cut to at most 50, never inside a surrogate pair, and ends with `…`.

```ts
formatValue('multiply'); // '"multiply"'
formatValue({ id: 1 }); // '{"id":1}'
formatValue(new TypeError('bad')); // 'TypeError: bad'
formatValue(new Map([[1, 2]])); // 'Map(1)'
formatValue(() => 1); // '[function]'
formatValue(undefined); // 'undefined'
formatValue('a'.repeat(100)); // 49 times "a" after an opening quote, then "…"
```

### `errorMessageOf`

Gives the message of a value that a `catch` or a rejected promise gave, for a message shown to a person. It never throws, whatever the value is, unlike `error instanceof Error ? error.message : String(error)`, which throws for a value such as an object without a prototype or a revoked `Proxy`.

- An `Error`, including a subclass such as `TypeError` or `AggregateError`, gives its `message`, in full.
- A string gives itself, in full and without quotes.
- When that text is empty, or the message is not a string or cannot be read, the result is the text that `formatValue` gives for the value, such as `TypeError` for a `TypeError` without a message, or `""` for an empty string.
- Any other value gives the text that `formatValue` gives, such as `{"code":42}` or `undefined`.
- An `Error` from another realm, such as a `vm` context or an iframe, or an object whose `Symbol.toStringTag` is `'Error'`, is recognized as in `formatValue`.
- Neither an error's `cause` nor an `AggregateError`'s `errors` is read.

```ts
errorMessageOf(new Error('Not found')); // 'Not found'
errorMessageOf(new TypeError()); // 'TypeError'
errorMessageOf('Network down'); // 'Network down'
errorMessageOf({ code: 42 }); // '{"code":42}'
errorMessageOf(undefined); // 'undefined'
```

## License

MIT. See [LICENSE](LICENSE).

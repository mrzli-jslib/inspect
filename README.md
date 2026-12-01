# Inspect

Turns any value into a short, safe text for messages.

## Usage

```ts
import { formatValue } from '@mrzli-jslib/inspect';

const value: unknown = JSON.parse('"7"');
throw new Error(`'value' must be a number, got ${formatValue(value)}`);
```

## API

### `formatValue`

Formats a value as a short text for a message, such as an error message. It never throws, whatever the value is.

- A string is shown in double quotes, with escapes as in JSON.
- An `Error`, including a subclass, is shown as `<name>: <message>`, such as `Error: boom` or `TypeError: bad`. When the message is empty, only the name is shown.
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

## License

MIT. See [LICENSE](LICENSE).

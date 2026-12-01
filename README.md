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
- An object or an array is shown as JSON.
- A function is shown as `[function]`.
- An object that cannot be turned into JSON, such as one with a circular reference or a `BigInt` value, is shown as `[object]`.
- Any other value, such as a number, `null`, `undefined` or a symbol, is shown with `String`.
- A result longer than 50 UTF-16 code units is cut to at most 50, never inside a surrogate pair, and ends with `…`.

```ts
formatValue('multiply'); // '"multiply"'
formatValue({ id: 1 }); // '{"id":1}'
formatValue(() => 1); // '[function]'
formatValue(undefined); // 'undefined'
formatValue('a'.repeat(100)); // 49 times "a" after an opening quote, then "…"
```

## License

MIT. See [LICENSE](LICENSE).

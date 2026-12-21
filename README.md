# js-quick-utils

Turn duplicate records into pages, format their titles and coalesce repeated UI updates. Seven named ES module exports, no dependencies or build step.

## Getting started

Open the repository root. Use Node 22 or newer for the test runner and mock timers.

~~~sh
npm test
npm run example
~~~

The [catalog example](examples/catalog.js) processes sample records. Only the final page request renders.

~~~text
Learn JS /1-learn-js
தமிழ் /2-தமிழ்
~~~

From a module in the project root or a browser module served alongside src, use a relative import.

~~~js
import { uniqueBy, chunk, slugify } from './src/index.js';

const rows = [{id: 1}, {id: 1}, {id: 2}];
const pages = chunk(uniqueBy(rows, row => row.id), 1);
// [[{id: 1}], [{id: 2}]]
slugify('தமிழ் Notes', {unicode: true}); // 'தமிழ்-notes'
~~~

## API

| Call | Behavior |
| --- | --- |
| capitalize(text) | Uppercases the first Unicode code point without lowercasing the suffix. Case conversion can expand a letter. |
| slugify(text, options) | Lowercases, drops punctuation and joins whitespace, underscores and hyphens with one hyphen. ASCII by default. Set unicode to true for NFC-normalized letters, marks and numbers across scripts. |
| unique(array) | Keeps the first occurrence in Set order. NaN matches NaN. Objects compare by reference. |
| uniqueBy(array, keyOf) | Keeps the first record for each Set key. Missing keys collapse together. A non-function selector throws TypeError. |
| chunk(array, size) | Returns shallow batches with a possibly shorter last batch. Returns [] unless size is a positive safe integer. |
| clamp(value, min, max) | Inclusive numeric bounds. Supply min <= max. Reversed bounds return max for ordinary numbers. NaN propagates. |
| debounce(fn, delayMs = 300) | Runs once after calls stop, using the last receiver and arguments. Requires a function (TypeError) and an integer delay from 0 through 2147483647 (RangeError). |

Text helpers return an empty string for non-strings. Slugs can be empty or collide. Include a stable ID in routes. Array helpers return [] for non-arrays with valid callbacks and leave inputs unchanged.

### Search field cleanup

~~~js
import { debounce } from './src/index.js';

export function bindSearch(input, search) {
  const update = debounce(search, 200);
  const onInput = () => update(input.value);
  input.addEventListener('input', onInput);
  return () => {
    input.removeEventListener('input', onInput);
    update.cancel();
  };
}
~~~

Calling the wrapper returns undefined. cancel() discards queued work. flush() runs it immediately and returns the callback result, or undefined when idle. Neither stops work already running.

## Contributing

Include a minimal reproduction, a regression test under test/ and an example for any public behavior change. Run both commands above. Prefer deterministic mock timers over sleeps. See [contribution guidelines](https://github.com/prasadarima/js-quick-utils/blob/main/CONTRIBUTING.md).

MIT © 2026 Prasad. See LICENSE.

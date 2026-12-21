/** Uppercase the first Unicode code point, preserving the rest. */
export function capitalize(str) {
  if (typeof str !== 'string' || !str) return '';
  const first = String.fromCodePoint(str.codePointAt(0));
  return first.toUpperCase() + str.slice(first.length);
}

/** Keep legacy ASCII paths stable unless Unicode is requested. */
export function slugify(str, options) {
  if (typeof str !== 'string') return '';
  const lower = str.toLowerCase().trim();
  const clean = options?.unicode === true
    ? lower.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    : lower.replace(/[^\w\s-]/g, '');
  return clean.replace(/[\s_-]+/g, '-').replace(/^-|-$/g, '');
}

/** Keep the first occurrence of each value in input order. */
export function unique(arr) {
  return Array.isArray(arr) ? [...new Set(arr)] : [];
}

/** Keep the first record for each key returned by keyOf(record). */
export function uniqueBy(arr, keyOf) {
  if (typeof keyOf !== 'function') throw new TypeError('Expected a key function');
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  return arr.filter(item => {
    const key = keyOf(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Split into shallow copies. Invalid sizes produce no batches. */
export function chunk(arr, size) {
  if (!Array.isArray(arr) || !Number.isSafeInteger(size) || size < 1) return [];
  const batches = [];
  for (let i = 0; i < arr.length; i += size) {
    batches.push(arr.slice(i, i + size));
  }
  return batches;
}

/** Bound a number to the closed interval [min, max]. */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** Schedule the latest call on the trailing edge. */
export function debounce(fn, delayMs = 300) {
  if (typeof fn !== 'function') throw new TypeError('Expected a function');
  if (!Number.isInteger(delayMs) || delayMs < 0 || delayMs > 2147483647) {
    throw new RangeError('Expected a delay of 0 to 2147483647 milliseconds');
  }
  let timer, pending;

  function cancel() {
    clearTimeout(timer);
    timer = pending = undefined;
  }

  function flush() {
    const call = pending;
    // Reset before invoking so a recursive call can schedule the next run.
    cancel();
    if (call) return fn.apply(call.receiver, call.args);
  }

  function debounced(...args) {
    clearTimeout(timer);
    pending = { receiver: this, args };
    timer = setTimeout(flush, delayMs);
  }

  return Object.assign(debounced, { cancel, flush });
}

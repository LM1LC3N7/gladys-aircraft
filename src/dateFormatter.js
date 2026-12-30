// -----------------------------------------------------------------------------
// One date formatter per locale and options, created once and reused. A new
// Intl.DateTimeFormat at every call keeps about 25 KB of native memory each,
// which Node frees too late for a small container.
// -----------------------------------------------------------------------------

/** More than the few languages, zones and formats in use: a bound, not a target. */
const MAX_FORMATTERS = 100;
const formatters = new Map();

/** The shared formatter; throws a RangeError on an unknown time zone, as Intl does. */
export function dateFormatter(locale, options) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    if (formatters.size >= MAX_FORMATTERS) {
      formatters.delete(formatters.keys().next().value);
    }
    formatters.set(key, formatter);
  }
  return formatter;
}

const formatters = new Map<string, Intl.NumberFormat>();

export function formatCents(cents: number, locale = 'en-US', currency = 'USD'): string {
  const id = `${locale}|${currency}`;
  let f = formatters.get(id);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatters.set(id, f);
  }
  return f.format(cents / 100);
}

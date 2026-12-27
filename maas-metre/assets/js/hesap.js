// What the web tools calculate, with no page in it. The same rules as the app
// (lib/salary-calc.ts there): a month counts at its average rate, and prices
// are read from the index of the month before, the level they stood at as the
// month began.

export const YARDSTICKS = ['cpi', 'usd', 'eur', 'gold'];

export function shiftMonth(month, by) {
  const [year, m] = month.split('-').map(Number);
  const at = year * 12 + (m - 1) + by;
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
}

/** A figure for a month, or null when there is none. */
export function figure(rates, name, month) {
  const i = rates.months.indexOf(month);
  return i < 0 ? null : (rates[name][i] ?? null);
}

/** The newest month up to `until` that has a figure. */
export function newest(rates, name, until) {
  for (let i = rates.months.length - 1; i >= 0; i -= 1) {
    if (rates.months[i] <= until && rates[name][i] != null) return rates.months[i];
  }
  return null;
}

/**
 * How many times over each yardstick rose between two months, seen as lira:
 * `factor` is what a salary has to be multiplied by to stand still. `through`
 * is the last month that counted. A yardstick with no figure is left out.
 */
export function factors(rates, from, to) {
  const out = {};
  for (const name of YARDSTICKS) {
    const start = name === 'cpi' ? shiftMonth(from, -1) : from;
    const through = newest(rates, name, name === 'cpi' ? shiftMonth(to, -1) : to);
    const then = figure(rates, name, start);
    if (then == null || through == null || through < start) continue;
    out[name] = { factor: figure(rates, name, through) / then, through };
  }
  return out;
}

/** Consumer prices against a year before, for the newest month published. */
export function yearlyInflation(rates) {
  const month = newest(rates, 'cpi', rates.months.at(-1));
  const before = month && figure(rates, 'cpi', shiftMonth(month, -12));
  return before ? { month, percent: (figure(rates, 'cpi', month) / before - 1) * 100 } : null;
}

/** What is left of a raise once a yardstick is taken out, in percent. */
export const realChange = (raisePercent, factor) => ((1 + raisePercent / 100) / factor - 1) * 100;

/** "45.000,50" or "45000" as a number; null when it is not one. */
export function parseAmount(text) {
  const clean = text.replace(/[₺%\s]/g, '');
  if (!/^\d{1,3}(\.\d{3})+(,\d+)?$|^\d+([.,]\d+)?$/.test(clean)) return null;
  const plain = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(clean) ? clean.replace(/\./g, '') : clean;
  return Number(plain.replace(',', '.'));
}

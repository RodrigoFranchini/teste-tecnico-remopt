const reaisFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

export interface CentsParts {
  /** "-" for negative amounts, "" otherwise. */
  sign: string;
  /** Whole reais with pt-BR thousands separator, e.g. "1.234". */
  reais: string;
  /** Always two digits, e.g. "05". */
  cents: string;
}

/**
 * Splits an integer amount of cents into reais and cents using integer math
 * only (no division into floats).
 */
export function splitCents(amountCents: number): CentsParts {
  const abs = Math.abs(Math.trunc(amountCents));
  return {
    sign: amountCents < 0 ? "-" : "",
    reais: reaisFormatter.format(Math.floor(abs / 100)),
    cents: String(abs % 100).padStart(2, "0"),
  };
}

/** Formats cents without the currency symbol (e.g. 1990 -> "19,90"). */
export function formatAmount(amountCents: number): string {
  const { sign, reais, cents } = splitCents(amountCents);
  return `${sign}${reais},${cents}`;
}

/**
 * Formats an integer amount of cents as Brazilian Reais (e.g. 1990 -> "R$ 19,90").
 * Display only: every calculation must stay in integer cents.
 */
export function formatCents(amountCents: number): string {
  return `R$ ${formatAmount(amountCents)}`;
}

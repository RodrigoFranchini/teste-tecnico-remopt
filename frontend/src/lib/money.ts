const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/**
 * Formats an integer amount of cents as Brazilian Reais (e.g. 1990 -> "R$ 19,90").
 * Display only: every calculation must stay in integer cents.
 */
export function formatCents(cents: number): string {
  return brlFormatter.format(cents / 100);
}

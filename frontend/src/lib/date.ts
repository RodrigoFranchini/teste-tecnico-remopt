const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });
const timeFormatter = new Intl.DateTimeFormat("pt-BR", { timeStyle: "short" });

/** Formats an ISO date string as a pt-BR date and time (e.g. "10/12/2026 às 15:30"). */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return `${dateFormatter.format(date)} às ${timeFormatter.format(date)}`;
}

/** Tiny class-name joiner (no extra dependency). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Single "Jan 2025" month label from a `YYYY-MM` string. */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split("-");
  const month = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ][Number(m) - 1];
  return `${month} ${y}`;
}

/** "Jan 2025 – Mar 2025" style month range; omitted end = "Present". */
export function formatMonthRange(start: string, end?: string): string {
  return `${formatMonth(start)} – ${end ? formatMonth(end) : "Present"}`;
}

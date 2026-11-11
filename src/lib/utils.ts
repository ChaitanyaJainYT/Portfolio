/** Tiny class-name joiner (no extra dependency). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** "Jan 2025 – Mar 2025" style month range; omitted end = "Present". */
export function formatMonthRange(start: string, end?: string): string {
  const fmt = (ym: string) => {
    const [y, m] = ym.split("-");
    const month = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ][Number(m) - 1];
    return `${month} ${y}`;
  };
  return `${fmt(start)} – ${end ? fmt(end) : "Present"}`;
}

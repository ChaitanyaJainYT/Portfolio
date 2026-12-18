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

/**
 * "3 days ago" / "2 weeks ago" relative label from a `YYYY-MM-DD` string
 * (plan §9.5 activity feed). For the static export this evaluates at build
 * time, so labels refresh on every deploy.
 */
export function relativeDate(iso: string, now: Date = new Date()): string {
  const then = Date.parse(`${iso}T00:00:00Z`);
  const days = Math.floor((now.getTime() - then) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 28) {
    const weeks = Math.floor(days / 7);
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }
  if (days < 365) {
    const months = Math.max(1, Math.floor(days / 30));
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  }
  const years = Math.max(1, Math.floor(days / 365));
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

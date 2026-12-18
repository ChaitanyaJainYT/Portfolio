/**
 * Page transition wrapper (plan §13: "lightweight fade using template.tsx —
 * keep route change instant, no blocking exit animations").
 *
 * Next remounts the template on every navigation, so the CSS fade replays
 * once per route change. D18-safe by construction: the animation lives in
 * CSS, so the DOM is byte-identical for every motion preference — the
 * global reduced-motion rule collapses it to 0.01ms, and visitors who turn
 * the effect off (`data-fx-transitions="off"`, arcade-fx pref) get
 * `animation: none`.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}

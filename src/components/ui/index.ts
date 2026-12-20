/**
 * UI component library — the single source of visual truth for the site.
 * Import from here (`@/components/ui`) so every screen shares the same
 * primitives; do not re-implement buttons, cards, pills, tables etc.
 *
 * Client components keep their own "use client" directives in their files.
 */

// Actions
export { Button, type ButtonProps } from "./Button";
export { IconButton, type IconButtonProps } from "./IconButton";

// Display
export { Badge, StatusPill } from "./Badge";
export { Card, CardHeader, CardBody } from "./Card";
export { SectionHeader } from "./SectionHeader";
export { Kbd } from "./Kbd";
export { GitHubIcon, LinkedInIcon, SocialIcon } from "./BrandIcons";

// Forms & toggles
export { TextField, TextArea } from "./FormFields";
export { SegmentedControl, type SegmentedOption } from "./Toggle";

// Feedback & overlays
export { ProgressBar, LevelPips } from "./ProgressBar";
export { EmptyState } from "./Feedback";
export { Tooltip } from "./Tooltip";
export { Tabs, type TabItem } from "./Tabs";

/* Deliberately NOT re-exported here: Modal, Table, List/ListItem,
   SelectField, Toggle, Spinner, Skeleton. Webpack can't tree-shake
   unused re-exports without `sideEffects`, so every barrel import used
   to drag these into ALL routes (Phase 9 bundle gate). Their consumers
   import them directly from the file (e.g. `@/components/ui/Modal`). */

// Motion
export {
  ScrollReveal,
  Counter,
  fadeUp,
  fadeIn,
  scaleIn,
  staggerContainer,
  EASE_OUT,
} from "./Motion";

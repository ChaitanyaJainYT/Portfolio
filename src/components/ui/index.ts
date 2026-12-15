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
export { Table, type TableColumn } from "./Table";
export { List, ListItem } from "./List";
export { Kbd } from "./Kbd";
export { GitHubIcon, LinkedInIcon, SocialIcon } from "./BrandIcons";

// Forms & toggles
export { TextField, TextArea, SelectField } from "./FormFields";
export { Toggle, SegmentedControl, type SegmentedOption } from "./Toggle";

// Feedback & overlays
export { ProgressBar, LevelPips } from "./ProgressBar";
export { Skeleton, Spinner, EmptyState } from "./Feedback";
export { Tooltip } from "./Tooltip";
export { Modal } from "./Modal";
export { Tabs, type TabItem } from "./Tabs";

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

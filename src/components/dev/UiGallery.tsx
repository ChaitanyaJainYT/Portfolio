"use client";

import { useState } from "react";
import { Play, Download, Search } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Counter,
  EmptyState,
  IconButton,
  Kbd,
  LevelPips,
  ProgressBar,
  ScrollReveal,
  SegmentedControl,
  StatusPill,
  Tabs,
  TextArea,
  TextField,
  Tooltip,
} from "@/components/ui";
/* Dev-gallery-only primitives: direct imports keep them out of every
   route's bundle (see the note in ui/index.ts — Phase 9 bundle gate). */
import { List, ListItem } from "@/components/ui/List";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/FormFields";
import { Skeleton, Spinner } from "@/components/ui/Feedback";
import { Table } from "@/components/ui/Table";
import { Toggle } from "@/components/ui/Toggle";

const ROWS = [
  { id: "1", project: "AI Incident Analyzer", status: "Released", impact: 5, date: "2025-03" },
  { id: "2", project: "Teams Productivity Bot", status: "In Development", impact: 4, date: "2025-01" },
  { id: "3", project: "Portfolio Website", status: "Early Access", impact: 3, date: "2024-11" },
] as const;

/** Interactive showcase of every UI-library primitive. */
export function UiGallery() {
  const [modalOpen, setModalOpen] = useState(false);
  const [toggleOn, setToggleOn] = useState(true);
  const [segment, setSegment] = useState("grid");
  const [text, setText] = useState("");

  return (
    <div className="flex flex-col gap-12">
      {/* ---------------------------------------------------------- Actions */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Actions ──</h2>
        <Card>
          <CardBody className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
            <Button href="https://github.com" variant="secondary">
              External ↗
            </Button>
            <Button variant="secondary" download>
              <Download className="h-4 w-4" /> Download
            </Button>
          </CardBody>
        </Card>
        <Card className="mt-3">
          <CardBody className="flex flex-wrap items-center gap-3">
            <IconButton icon={<Play className="h-4 w-4" />} label="Play" variant="primary" />
            <IconButton icon={<Search className="h-4 w-4" />} label="Search" variant="outline" />
            <IconButton icon={<Download className="h-4 w-4" />} label="Download" />
            <IconButton icon={<Play className="h-4 w-4" />} label="Tooltip demo" tooltip variant="outline" />
            <span className="telemetry flex items-center gap-2 text-muted">
              Shortcuts <Kbd>⌘K</Kbd> <Kbd>/</Kbd> <Kbd>Esc</Kbd>
            </span>
          </CardBody>
        </Card>
      </section>

      {/* --------------------------------------------------------- Badges */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Badges &amp; Pills ──</h2>
        <Card>
          <CardBody className="flex flex-wrap items-center gap-2">
            <StatusPill status="Released" />
            <StatusPill status="In Development" />
            <StatusPill status="Early Access" />
            <StatusPill status="Prototype" />
            <StatusPill status="Archived" />
            <span className="mx-2 h-6 w-px bg-border" aria-hidden />
            <Badge tone="default">default</Badge>
            <Badge tone="accent">accent</Badge>
            <Badge tone="success">success</Badge>
            <Badge tone="warn">warn</Badge>
            <Badge tone="rare">rare</Badge>
            <Badge tone="epic">epic</Badge>
            <Badge tone="legendary">legendary</Badge>
          </CardBody>
        </Card>
      </section>

      {/* ------------------------------------------------------- Containers */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Containers ──</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <Card>
            <CardHeader title="Card header" action={<Badge tone="accent">v2.0</Badge>} />
            <CardBody>
              <p className="text-sm text-muted">
                Bevel-bordered surface with optional header strip and body padding.
              </p>
            </CardBody>
          </Card>
          <Card interactive>
            <CardBody>
              <p className="text-sm text-text">
                <strong className="font-display uppercase">Interactive card</strong>
                <br />
                <span className="text-muted">Hover for the accent glow.</span>
              </p>
            </CardBody>
          </Card>
          <Card as="article">
            <CardBody>
              <p className="text-sm text-muted">
                <code className="telemetry text-accent">as=&quot;article&quot;</code> — semantic element slot.
              </p>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* ----------------------------------------------------------- Forms */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Forms &amp; Toggles ──</h2>
        <Card>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Search projects"
              placeholder="Type to filter…"
              icon={<Search className="h-4 w-4" />}
              value={text}
              onChange={(e) => setText(e.target.value)}
              hint="Hints render under the field."
            />
            <TextField label="Email" placeholder="you@example.com" error="Enter a valid email." />
            <SelectField label="Sort by" defaultValue="featured">
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="impact">Impact</option>
            </SelectField>
            <TextArea label="Message" placeholder="Say hi…" />
            <div className="flex flex-col gap-3">
              <Toggle
                checked={toggleOn}
                onChange={setToggleOn}
                label={<span className="text-sm text-text">Sound effects</span>}
              />
              <div className="flex flex-wrap items-center gap-3">
                <SegmentedControl
                  ariaLabel="View mode"
                  value={segment}
                  onChange={setSegment}
                  options={[
                    { value: "grid", label: "Grid" },
                    { value: "list", label: "List" },
                    { value: "compact", label: "Compact" },
                  ]}
                />
              </div>
            </div>
          </CardBody>
        </Card>
      </section>

      {/* ------------------------------------------------------------ Data */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Data Display ──</h2>
        <Card>
          <CardBody>
            <Table
              caption="Sample projects"
              columns={[
                { key: "project", header: "Project" },
                {
                  key: "status",
                  header: "Status",
                  render: (r) => <StatusPill status={r.status} />,
                },
                {
                  key: "impact",
                  header: "Impact",
                  align: "right",
                  hideBelow: "sm",
                  render: (r) => <LevelPips level={r.impact} label="Impact" />,
                },
                { key: "date", header: "Date", align: "right", hideBelow: "md" },
              ]}
              rows={[...ROWS]}
              rowKey={(r) => r.id}
            />
          </CardBody>
        </Card>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Card>
            <CardHeader title="Progress" />
            <CardBody className="flex flex-col gap-4">
              <ProgressBar value={9420} max={10000} label="XP to next rank" showValue />
              <ProgressBar value={40} tone="warn" label="Kubernetes achievement" />
              <ProgressBar value={100} tone="success" label="Deploy pipeline" />
              <LevelPips level={4} label="Azure" />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="List" />
            <CardBody className="p-0">
              <List>
                <ListItem
                  icon={<Play className="h-4 w-4" />}
                  title="Shipped v2.0"
                  description="RCA pipeline rewrite"
                  meta="2d"
                />
                <ListItem
                  icon={<Search className="h-4 w-4" />}
                  title="Opened PR #48"
                  description="Library filter sync"
                  meta="5d"
                />
                <ListItem title="No icon row" description="Lists are just dividers + rows." meta="1w" />
              </List>
            </CardBody>
          </Card>
        </div>

        <Card className="mt-3">
          <CardBody className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold text-accent">
                <Counter value={128} suffix="+" />
              </p>
              <p className="telemetry text-muted">Commits</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-accent">
                <Counter value={6} suffix=" yrs" />
              </p>
              <p className="telemetry text-muted">Experience</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-accent">
                <Counter value={24} suffix="+" />
              </p>
              <p className="telemetry text-muted">Technologies</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-accent">
                <Counter value={99} suffix="%" />
              </p>
              <p className="telemetry text-muted">Uptime</p>
            </div>
          </CardBody>
        </Card>
      </section>

      {/* -------------------------------------------------------- Feedback */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Feedback &amp; Overlays ──</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Card>
            <CardHeader title="States" />
            <CardBody className="flex flex-wrap items-center gap-4">
              <Spinner label="Loading" />
              <div className="w-40">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
              </div>
              <Tooltip label="Tooltip on hover">
                <Button variant="ghost" size="sm">
                  Hover me
                </Button>
              </Tooltip>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Dialog &amp; empty" />
            <CardBody className="flex flex-col gap-3">
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                Open modal
              </Button>
              <EmptyState
                title="No games match"
                description="Clear the filters to see the full library."
                action={
                  <Button variant="ghost" size="sm">
                    Clear filters
                  </Button>
                }
                className="py-6"
              />
            </CardBody>
          </Card>
        </div>

        <Card className="mt-3">
          <CardBody>
            <Tabs
              ariaLabel="Gallery tabs"
              items={[
                { id: "one", label: "Tab one", content: <p className="py-3 text-sm text-muted">Panel one — arrow keys move between tabs.</p> },
                { id: "two", label: "Tab two", content: <p className="py-3 text-sm text-muted">Panel two.</p> },
                { id: "three", label: "Tab three", content: <p className="py-3 text-sm text-muted">Panel three.</p> },
              ]}
            />
          </CardBody>
        </Card>
      </section>

      {/* ---------------------------------------------------------- Motion */}
      <section>
        <h2 className="telemetry mb-3 text-accent">── Motion ──</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {["Scroll reveal A", "Scroll reveal B", "Scroll reveal C"].map((t, i) => (
            <ScrollReveal key={t} delay={i * 0.08}>
              <Card>
                <CardBody>
                  <p className="font-display text-sm font-bold uppercase tracking-wider text-text">{t}</p>
                  <p className="mt-1 text-sm text-muted">
                    Fades up once in view; static under reduced motion.
                  </p>
                </CardBody>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal dialog"
        description="Focus is trapped; Esc closes; focus returns to the trigger."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setModalOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-muted">
          Every overlay in the site (lightbox, command palette, bottom sheets) builds on this
          dialog pattern: <Kbd>Esc</Kbd> closes, <Kbd>Tab</Kbd> cycles focus.
        </p>
      </Modal>
    </div>
  );
}

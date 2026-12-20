"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Download, Mail, Send } from "lucide-react";
import { Button, Card, SectionHeader, SocialIcon, TextArea, TextField } from "@/components/ui";
import type { Social } from "@/types";

/**
 * Co-op contact block (plan §9.8): mailto + copy-to-clipboard, social
 * buttons and the resume download. The transmission form only renders when
 * `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` is set at build time (static export —
 * no backend of our own); otherwise the fallback card shows a mailto CTA.
 */
export function ContactSection({
  title,
  kicker = "// Direct channels",
  email,
  resume,
  socials,
}: {
  title: string;
  kicker?: string;
  email?: string;
  resume?: string;
  socials: Social[];
}) {
  const [copied, setCopied] = useState(false);
  const endpoint = process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;

  const copyEmail = () => {
    if (!email) return;
    navigator.clipboard
      .writeText(email)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        /* Clipboard unavailable — the address stays visible as text. */
      });
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="cv-skip mx-auto max-w-[1440px] px-4 py-12 md:px-6 lg:px-10"
    >
      <SectionHeader
        id="contact-heading"
        title={title}
        kicker={kicker}
        telemetry="Port: 9000 // secure"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="telemetry text-accent">Direct channels</p>

          {email ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${email}`}
                className="flex min-h-[44px] min-w-0 items-center gap-2 rounded border border-border bg-bg-elevated px-3 text-sm font-semibold text-text transition-colors hover:border-accent/60"
              >
                <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span className="truncate">{email}</span>
              </a>
              <Button variant="ghost" onClick={copyEmail} aria-label="Copy email to clipboard">
                {copied ? (
                  <Check className="h-4 w-4 text-success" aria-hidden />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          ) : null}

          {socials.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {socials.map((social) => (
                <li key={social.url}>
                  <Button href={social.url} variant="secondary" external>
                    <SocialIcon type={social.type} className="h-4 w-4" aria-hidden />
                    {social.type}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}

          {resume ? (
            <div className="mt-4">
              <Button href={resume} download>
                <Download className="h-4 w-4" aria-hidden />
                Resume (PDF)
              </Button>
            </div>
          ) : null}
        </Card>

        {endpoint ? (
          <ContactForm endpoint={endpoint} />
        ) : (
          <Card className="flex flex-col justify-between p-5">
            <div>
              <p className="telemetry text-accent">Open party slot</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Building something with AI, automation or cloud? Send the brief —
                scope, timeline, stack — and expect a reply within a couple of
                days.
              </p>
            </div>
            {email ? (
              <div className="mt-5">
                <Button href={`mailto:${email}`} size="lg" className="w-full">
                  <Send className="h-4 w-4" aria-hidden />
                  Transmit ping
                </Button>
              </div>
            ) : null}
          </Card>
        )}
      </div>
    </section>
  );
}

/** Static-friendly contact form: honeypot, client validation, POST to the endpoint. */
function ContactForm({ endpoint }: { endpoint: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [honeypot, setHoneypot] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const next: typeof errors = {};
    if (!name) next.name = "Tell me who you are.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (message.length < 10) next.message = "Message should be at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // Bots fill hidden fields — fake a success so they learn nothing.
    if (honeypot) {
      setStatus("sent");
      form.reset();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <Card className="flex flex-col items-start justify-center gap-3 p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded border border-success/40 bg-success/10 text-success">
          <Check className="h-5 w-5" aria-hidden />
        </span>
        <p className="font-display text-sm font-bold uppercase tracking-wide">Signal received</p>
        <p className="text-sm text-muted">Thanks — your transmission landed. Expect a reply soon.</p>
        <Button variant="ghost" onClick={() => setStatus("idle")}>
          Send another
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <p className="telemetry text-accent">Transmit co-op ping</p>
      <form onSubmit={onSubmit} noValidate className="mt-3 space-y-3">
        <TextField
          label="Callsign / name"
          name="name"
          autoComplete="name"
          placeholder="e.g. Commander Shepard"
          error={errors.name}
          required
        />
        <TextField
          label="Comms channel (email)"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email}
          required
        />
        <TextArea
          label="Mission objective / message"
          name="message"
          rows={4}
          placeholder="Brief the project scope, timeline, stack…"
          error={errors.message}
          required
        />
        {/* Honeypot — hidden from humans, irresistible to bots */}
        <TextField
          name="website"
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          containerClassName="absolute -left-[9999px] h-px w-px overflow-hidden"
        />
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={status === "sending"}>
            <Send className="h-4 w-4" aria-hidden />
            {status === "sending" ? "Transmitting…" : "Transmit signal"}
          </Button>
          {status === "error" ? (
            <p role="alert" className="text-xs text-danger">
              Transmission failed — please email instead.
            </p>
          ) : null}
        </div>
      </form>
    </Card>
  );
}

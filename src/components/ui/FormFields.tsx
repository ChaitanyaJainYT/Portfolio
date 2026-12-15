"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FIELD =
  "w-full rounded border border-border bg-bg-elevated px-3 text-sm text-text " +
  "placeholder:text-muted transition-colors hover:border-accent/40 " +
  "focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent " +
  "min-h-[44px]";

interface FieldShellProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  id: string;
  className?: string;
}

function FieldShell({ label, hint, error, id, className, children }: FieldShellProps & { children: ReactNode }) {
  const messageId = `${id}-msg`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <label htmlFor={id} className="telemetry text-muted">
          {label}
        </label>
      ) : null}
      {children}
      {hint || error ? (
        <p id={messageId} className={cn("text-xs", error ? "text-danger" : "text-muted")}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Class applied to the <input>. */
  className?: string;
  /** Class applied to the outer wrapper. */
  containerClassName?: string;
  /** Leading icon inside the field (decorative). */
  icon?: ReactNode;
};

/** Labeled text input with hint/error support (plan §15: real labels, aria-describedby). */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, id, className, containerClassName, icon, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId} className={containerClassName}>
      <span className="relative block">
        {icon ? (
          <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            {icon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
          className={cn(FIELD, !!icon && "pl-9", !!error && "border-danger", className)}
          {...rest}
        />
      </span>
    </FieldShell>
  );
});

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  containerClassName?: string;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, hint, error, id, className, containerClassName, rows = 5, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId} className={containerClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
        className={cn(FIELD, "min-h-[7rem] py-2", !!error && "border-danger", className)}
        {...rest}
      />
    </FieldShell>
  );
});

export type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
};

/** Native <select> with arcade styling (custom chevron, native a11y). */
export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, hint, error, id, className, containerClassName, children, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId} className={containerClassName}>
      <span className="relative block">
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
          className={cn(FIELD, "appearance-none pr-9", !!error && "border-danger", className)}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
      </span>
    </FieldShell>
  );
});

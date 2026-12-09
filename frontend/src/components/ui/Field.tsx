"use client";

import { forwardRef, useId, useState } from "react";
import Icon from "@/components/ui/Icon";

const control =
  "w-full rounded-xl border bg-white px-3.5 text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/12 disabled:bg-slate-50 disabled:text-slate-500";

function controlClass(error?: string, extra = "") {
  return `${control} ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12" : "border-slate-300"} ${extra}`;
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  className?: string;
}

function FieldShell({
  id, label, error, hint, optional, className = "", children,
}: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-baseline justify-between text-sm font-medium text-ink">
        {label}
        {optional && <span className="text-xs font-normal text-slate-400">Optional</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600">
          <Icon name="alert" className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = FieldProps & React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, optional, className, id: idProp, type, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp ?? auto;
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={controlClass(error, `h-12 sm:h-11 ${isPassword ? "pr-12" : ""}`)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:text-ink"
          >
            <Icon name={show ? "eyeOff" : "eye"} className="h-[18px] w-[18px]" />
          </button>
        )}
      </div>
    </FieldShell>
  );
});

type SelectProps = FieldProps & React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, optional, className, id: idProp, children, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <div className="relative">
        <select ref={ref} id={id} aria-invalid={!!error || undefined} className={controlClass(error, "h-12 appearance-none pr-10 sm:h-11")} {...rest}>
          {children}
        </select>
        <Icon name="chevronDown" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>
    </FieldShell>
  );
});

type TextareaProps = FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ label, error, hint, optional, className, id: idProp, ...rest }: TextareaProps) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <textarea id={id} aria-invalid={!!error || undefined} className={controlClass(error, "min-h-24 py-2.5")} {...rest} />
    </FieldShell>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
      {message}
    </p>
  );
}

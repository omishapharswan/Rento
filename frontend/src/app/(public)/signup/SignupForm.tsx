"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import Button from "@/components/ui/Button";
import { FormError, Input } from "@/components/ui/Field";
import { errorMessage } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "email" | "password", string>>;

function validate(name: string, email: string, password: string): Errors {
  const e: Errors = {};
  if (name.trim().length < 2) e.name = "Enter your full name";
  if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address";
  if (password.length < 8) e.password = "Use at least 8 characters";
  else if (password.length > 72) e.password = "Use 72 characters or fewer";
  return e;
}

export default function SignupForm() {
  const { signup } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const live = touched ? validate(name, email, password) : errors;
  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : /[^a-zA-Z0-9]/.test(password) && /\d/.test(password) ? 3 : 2;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const found = validate(name, email, password);
    setErrors(found);
    if (Object.keys(found).length) return;
    setFormError("");
    setBusy(true);
    try {
      const user = await signup({ full_name: name.trim(), email: email.trim().toLowerCase(), password });
      router.replace(homeFor(user));
    } catch (err) {
      setFormError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={live.name} placeholder="Priya Sharma" />
      <Input label="Email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={live.email} placeholder="you@example.com" />
      <div>
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={live.password}
          hint="At least 8 characters. A number and a symbol make it stronger."
        />
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className={`h-1 flex-1 rounded-full transition-colors ${strength >= n ? (strength === 1 ? "bg-rose-400" : strength === 2 ? "bg-amber-400" : "bg-emerald-500") : "bg-slate-200"}`} />
          ))}
        </div>
      </div>
      <FormError message={formError} />
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        {busy ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-xs text-slate-500">
        Just looking? <Link href="/login?demo=renter" className="-my-3 inline-block py-3 font-semibold text-brand hover:underline">Try the demo renter</Link>
      </p>
    </form>
  );
}

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { FormError, Input } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { errorMessage } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/demo";
import type { User } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeNext(next: string | null, user: User): string {
  const home = homeFor(user);
  if (!next || !next.startsWith("/") || next.startsWith("//")) return home;
  const section = next.startsWith("/admin") ? "admin" : next.startsWith("/owner") ? "owner" : "user";
  return section === user.role && user.role_chosen ? next : home;
}

export default function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState<"form" | "renter" | "shop" | null>(null);
  const autoDemo = useRef(false);

  const doLogin = useCallback(
    async (e: string, p: string, which: "form" | "renter" | "shop") => {
      setFormError("");
      setBusy(which);
      try {
        const user = await login(e, p);
        router.replace(safeNext(params.get("next"), user));
      } catch (err) {
        setFormError(errorMessage(err));
        setBusy(null);
      }
    },
    [login, router, params]
  );

  const loginAsDemo = useCallback(
    (kind: "renter" | "shop") => {
      const acct = DEMO_ACCOUNTS[kind];
      setEmail(acct.email);
      setPassword(acct.password);
      setErrors({});
      doLogin(acct.email, acct.password, kind);
    },
    [doLogin]
  );

  useEffect(() => {
    const demo = params.get("demo");
    if (!autoDemo.current && (demo === "renter" || demo === "shop")) {
      autoDemo.current = true;
      loginAsDemo(demo);
    }
  }, [params, loginAsDemo]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address";
    if (!password) next.password = "Enter your password";
    setErrors(next);
    if (Object.keys(next).length) return;
    doLogin(email, password, "form");
  }

  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {(["renter", "shop"] as const).map((k) => (
          <Button key={k} variant="secondary" onClick={() => loginAsDemo(k)} loading={busy === k} disabled={!!busy} className="h-12 justify-start">
            {busy !== k && <Icon name={k === "renter" ? "user" : "store"} className="h-5 w-5 text-brand" />}
            Use {DEMO_ACCOUNTS[k].label.toLowerCase()}
          </Button>
        ))}
      </div>
      <div className="my-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@example.com"
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <FormError message={formError} />
        <Button type="submit" size="lg" className="w-full" loading={busy === "form"} disabled={!!busy}>
          {busy === "form" ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </div>
  );
}

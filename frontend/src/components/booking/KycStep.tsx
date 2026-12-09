"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { confirmKyc, errorMessage, startKyc } from "@/lib/api";
import { KYC_DEMO_CODE } from "@/lib/demo";
import { keys } from "@/lib/queries";
import type { KycStatus } from "@/lib/types";

/** One-time renter ID check. Sandbox provider: the code is always shown as a hint. */
export default function KycStep({ status, compact = false }: { status: KycStatus["status"]; compact?: boolean }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run<T>(fn: () => Promise<T>) {
    setBusy(true);
    setError("");
    try {
      const next = await fn();
      queryClient.setQueryData(keys.kyc, next);
      return next;
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code");
      return;
    }
    const next = await run(() => confirmKyc(code.trim()));
    if (next?.status === "verified") toast.success("ID verified. You can book now.");
  }

  if (status === "verified") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800">
        <Icon name="shield" className="h-6 w-6 shrink-0" />
        <div>
          <p className="font-semibold">You are verified</p>
          <p className="text-sm">You can book any available vehicle.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-amber-200 bg-amber-50/70 ${compact ? "p-4" : "p-5"}`}>
      <div className="flex items-start gap-3">
        <Icon name="idcard" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">Verify your ID once</p>
          <p className="mt-0.5 text-sm text-slate-600">Shops need a verified renter. This is a sandbox check, nothing is stored.</p>
        </div>
      </div>
      {status === "pending" ? (
        <form onSubmit={onVerify} noValidate className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
          <Input
            label="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            error={error}
            hint={`Demo only: enter ${KYC_DEMO_CODE}`}
            className="flex-1"
          />
          <Button type="submit" loading={busy} className="sm:mt-[26px]">Verify</Button>
        </form>
      ) : (
        <>
          <Button onClick={() => run(startKyc)} loading={busy} variant="dark" className="mt-4 w-full sm:w-auto">
            Start verification
          </Button>
          {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        </>
      )}
    </div>
  );
}

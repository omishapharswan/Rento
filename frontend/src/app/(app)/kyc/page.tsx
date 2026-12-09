"use client";

import KycStep from "@/components/booking/KycStep";
import PageHeader from "@/components/layout/PageHeader";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import { errorMessage } from "@/lib/api";
import { useKyc } from "@/lib/queries";

export default function KycPage() {
  const kyc = useKyc();
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader title="Verify your ID" subtitle="Needed once before your first booking." />
      {kyc.isError ? (
        <ErrorState message={errorMessage(kyc.error)} onRetry={() => kyc.refetch()} />
      ) : kyc.isPending ? (
        <Skeleton className="h-32 rounded-2xl" />
      ) : (
        <KycStep status={kyc.data.status} />
      )}
      <p className="text-xs text-slate-500">
        Rento stores only your verification status and a provider reference. ID numbers and documents are never stored.
      </p>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ErrorState, PageLoader } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import { errorMessage } from "@/lib/api";
import { useMyShop } from "@/lib/queries";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const shop = useMyShop();
  const router = useRouter();

  useEffect(() => {
    if (shop.isSuccess && shop.data === null) router.replace("/onboarding/shop");
  }, [shop.isSuccess, shop.data, router]);

  if (shop.isError) return <ErrorState message={errorMessage(shop.error)} onRetry={() => shop.refetch()} />;
  if (!shop.data) return <PageLoader />;

  const status = shop.data.status;
  return (
    <>
      {status !== "approved" && (
        <div role="status" className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 ${status === "pending" ? "border-amber-200 bg-amber-50 text-amber-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
          <Icon name={status === "pending" ? "clock" : "alert"} className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">{status === "pending" ? "Your shop is waiting for approval" : "Your shop is suspended"}</p>
            <p className="mt-0.5">
              {status === "pending"
                ? "Add your vehicles now. They become visible to renters as soon as an admin approves your shop."
                : "Your vehicles are hidden from renters. Contact the Rento admin team to restore your listing."}
            </p>
          </div>
        </div>
      )}
      {children}
    </>
  );
}

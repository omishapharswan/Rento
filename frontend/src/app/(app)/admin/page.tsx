import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/ui/Feedback";
import AdminOverview from "./AdminOverview";

export const metadata: Metadata = { title: "Admin overview" };

export default function AdminPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AdminOverview />
    </Suspense>
  );
}

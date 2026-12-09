import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/ui/Feedback";
import FleetManager from "./FleetManager";

export const metadata: Metadata = { title: "My vehicles" };

export default function OwnerVehiclesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <FleetManager />
    </Suspense>
  );
}

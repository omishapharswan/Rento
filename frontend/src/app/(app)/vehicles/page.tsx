import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/ui/Feedback";
import VehicleBrowser from "./VehicleBrowser";

export const metadata: Metadata = { title: "Explore vehicles" };

export default function VehiclesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <VehicleBrowser />
    </Suspense>
  );
}

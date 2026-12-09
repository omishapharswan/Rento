"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Segmented from "@/components/ui/Segmented";
import type { Range } from "@/lib/types";

export const RANGES: { value: Range; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
];

export function useRange(): Range {
  const value = useSearchParams().get("range");
  return RANGES.some((r) => r.value === value) ? (value as Range) : "30d";
}

export default function RangePicker() {
  const range = useRange();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <Segmented
      label="Date range"
      options={RANGES}
      value={range}
      onChange={(r) => router.replace(`${pathname}?range=${r}`, { scroll: false })}
    />
  );
}

"use client";

import { ErrorState } from "@/components/ui/Feedback";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-10">
      <ErrorState message={error.message || "Something went wrong on this page."} onRetry={reset} />
    </div>
  );
}

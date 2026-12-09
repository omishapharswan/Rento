"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-sand px-6 text-center">
      <h1 className="text-2xl">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-slate-600">An unexpected error stopped this page. Try again, or head back home.</p>
      <div className="mt-6 flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button variant="secondary" onClick={() => (window.location.href = "/")}>Home</Button>
      </div>
    </main>
  );
}

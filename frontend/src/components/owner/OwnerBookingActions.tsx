"use client";

import Button from "@/components/ui/Button";
import { useBookingAction } from "@/components/owner/useBookingAction";
import type { Booking } from "@/lib/types";

export default function OwnerBookingActions({ b }: { b: Booking }) {
  const action = useBookingAction();
  const busy = action.isPending && action.variables?.id === b.id;
  if (b.status === "pending") {
    return (
      <>
        <Button size="sm" variant="danger" disabled={busy} onClick={() => action.mutate({ id: b.id, action: "reject" })}>Decline</Button>
        <Button size="sm" loading={busy && action.variables?.action === "accept"} disabled={busy} onClick={() => action.mutate({ id: b.id, action: "accept" })}>Accept</Button>
      </>
    );
  }
  if (b.status === "confirmed") {
    return (
      <Button size="sm" variant="secondary" loading={busy} onClick={() => action.mutate({ id: b.id, action: "complete" })}>
        Mark completed
      </Button>
    );
  }
  return null;
}

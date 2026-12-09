"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { decideBooking, errorMessage } from "@/lib/api";
import type { Booking, BookingStatus, Page } from "@/lib/types";

const RESULT: Record<"accept" | "reject" | "complete", BookingStatus> = { accept: "confirmed", reject: "rejected", complete: "completed" };
const MESSAGE = { accept: "Booking confirmed", reject: "Booking declined", complete: "Marked as completed" };

/** Owner booking decisions with an optimistic status flip across every cached owner list. */
export function useBookingAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "reject" | "complete" }) => decideBooking(id, action),
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries({ queryKey: ["owner-bookings"] });
      const snapshot = queryClient.getQueriesData<Page<Booking>>({ queryKey: ["owner-bookings"] });
      queryClient.setQueriesData<Page<Booking>>({ queryKey: ["owner-bookings"] }, (old) =>
        old ? { ...old, items: old.items.map((b) => (b.id === id ? { ...b, status: RESULT[action] } : b)) } : old
      );
      return { snapshot };
    },
    onError: (err, _vars, ctx) => {
      ctx?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(errorMessage(err));
    },
    onSuccess: (_data, { action }) => toast.success(MESSAGE[action]),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["owner-stats"] });
    },
  });
}

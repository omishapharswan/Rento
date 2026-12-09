"use client";

import { FormEvent, useState } from "react";
import Button from "@/components/ui/Button";
import { FormError, Textarea } from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import StarRating from "@/components/ui/StarRating";
import { createReview, errorMessage } from "@/lib/api";

const WORDS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

export default function ReviewModal({ bookingId, vehicleName, open, onClose, onDone }: {
  bookingId: string;
  vehicleName: string;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setError("Pick a star rating");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await createReview(bookingId, rating, comment.trim() || undefined);
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Rate your rental" description={vehicleName}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="flex flex-col items-center">
          <StarRating value={rating} onChange={setRating} size="lg" />
          <p className="h-5 text-sm font-medium text-slate-600" aria-live="polite">{WORDS[rating]}</p>
        </div>
        <Textarea label="Your review" optional rows={4} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How were the vehicle, the shop and the pickup?" />
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" loading={busy}>Post review</Button>
      </form>
    </Modal>
  );
}

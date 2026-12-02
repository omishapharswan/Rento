import { api } from "@/lib/api";

export interface Review {
  id: string;
  shopId: string;
  userName: string;
  rating: number;
  comment?: string | null;
  sentimentLabel?: string | null;
  sentimentScore?: number | null;
  createdAt: string;
}

export async function getShopReviews(shopId: string): Promise<Review[]> {
  try {
    const res = await api.get<Review[]>(`/reviews/shop/${shopId}`);
    return res.data;
  } catch {
    return [];
  }
}

export async function createReview(bookingId: string, rating: number, comment?: string): Promise<Review> {
  const res = await api.post<Review>("/reviews", { bookingId, rating, comment });
  return res.data;
}

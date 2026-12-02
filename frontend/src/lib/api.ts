import axios from "axios";
import { Shop } from "@/types";
import { mockShops } from "@/lib/mockData";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000",
  timeout: 5000,
});

// Falls back to mock data until the backend /shops endpoint exists.
export async function getShops(): Promise<Shop[]> {
  try {
    const res = await api.get<Shop[]>("/shops");
    return res.data;
  } catch {
    return mockShops;
  }
}

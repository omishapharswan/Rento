import axios from "axios";
import type {
  ActivityItem, AdminShopRow, Booking, BookingStatus, Dashboard, DemandPoint, Insights, KycStatus,
  OwnerStats, Page, Range, RecommendedVehicle, Review, Role, Shop, ShopStatus, SmartFilters, User,
  Vehicle, VehicleCategory, VehicleCondition, VehicleDetail, VehicleListItem,
} from "@/lib/types";

const TOKEN_KEY = "rento_token";
export const SESSION_EXPIRED_EVENT = "rento:session-expired";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000",
  timeout: 15000,
});

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable (private mode) */
  }
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url === "/auth/login";
    if (axios.isAxiosError(err) && err.response?.status === 401 && getToken() && !isLogin) {
      setToken(null);
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(err);
  }
);

export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg).replace(/^Value error, /, "");
    if (!err.response) return "Cannot reach the server. Check that the backend is running.";
  }
  return fallback;
}

const get = async <T>(url: string, params?: object) => (await api.get<T>(url, { params })).data;
const post = async <T>(url: string, body?: unknown, params?: object) => (await api.post<T>(url, body, { params })).data;
const patch = async <T>(url: string, body?: unknown) => (await api.patch<T>(url, body)).data;

// Auth
export async function login(email: string, password: string): Promise<string> {
  const body = new URLSearchParams({ username: email, password });
  const res = await api.post<{ access_token: string }>("/auth/login", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return res.data.access_token;
}
export const register = (input: { full_name: string; email: string; password: string }) =>
  post<User>("/auth/register", input);
export const fetchMe = () => get<User>("/auth/me");
export const chooseRole = (role: Exclude<Role, "admin">) => post<User>("/auth/role", { role });

// Vehicles
export interface VehicleQuery {
  q?: string;
  category?: VehicleCategory;
  city?: string;
  maxPrice?: number;
  availableOnly?: boolean;
  sort?: "recommended" | "price_asc" | "price_desc" | "rating" | "newest";
  page?: number;
  pageSize?: number;
}
export const searchVehicles = (q: VehicleQuery) =>
  get<Page<VehicleListItem>>("/vehicles", {
    q: q.q || undefined,
    category: q.category,
    city: q.city || undefined,
    max_price: q.maxPrice || undefined,
    available_only: q.availableOnly || undefined,
    sort: q.sort,
    page: q.page,
    page_size: q.pageSize,
  });
export const getVehicle = (id: string) => get<VehicleDetail>(`/vehicles/${id}`);
export const getCities = () => get<string[]>("/vehicles/cities");
export const getRecommendations = (personalised: boolean, limit = 6) =>
  get<RecommendedVehicle[]>(personalised ? "/recommendations/for-me" : "/recommendations/popular", { limit });
export const getSimilar = (id: string, limit = 4) => get<RecommendedVehicle[]>(`/recommendations/similar/${id}`, { limit });
export const smartSearch = (query: string) => post<SmartFilters>("/ai/smart-search", { query });

// Shops & reviews
export const getShops = (p: { lat?: number; lng?: number; q?: string } = {}) =>
  get<Shop[]>("/shops", { lat: p.lat, lng: p.lng, radius_km: p.lat ? 50 : undefined, q: p.q || undefined });
export const getShop = (id: string) => get<Shop>(`/shops/${id}`);
export const getShopReviews = (id: string) => get<Review[]>(`/reviews/shop/${id}`);
export const createReview = (bookingId: string, rating: number, comment?: string) =>
  post<Review>("/reviews", { bookingId, rating, comment });

// Bookings, KYC, payments
export const getMyBookings = () => get<Booking[]>("/bookings/me");
export const createBooking = (vehicleId: string, startTime: string, endTime: string) =>
  post<Booking>("/bookings", { vehicleId, startTime, endTime });
export const cancelBooking = (id: string) => post<Booking>(`/bookings/${id}/cancel`);
export const decideBooking = (id: string, action: "accept" | "reject" | "complete") =>
  post<Booking>(`/bookings/${id}/decision`, { action });
export const getKyc = () => get<KycStatus>("/kyc/status");
export const startKyc = () => post<KycStatus>("/kyc/start");
export const confirmKyc = (code: string) => post<KycStatus>("/kyc/confirm", { code });
export async function payBooking(bookingId: string): Promise<void> {
  const order = await post<{ orderId: string; mock: boolean }>("/payments/order", { bookingId });
  if (!order.mock) throw new Error("Live payments are disabled in this demo build.");
  await post("/payments/verify", {
    razorpayOrderId: order.orderId,
    razorpayPaymentId: `pay_mock_${Date.now()}`,
    razorpaySignature: "mock_signature_demo",
  });
}

// Owner
export interface ShopInput {
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  idNumber: string;
  licenceNumber: string;
  gstNumber: string;
}
export interface VehicleInput {
  name: string;
  brand?: string | null;
  category: VehicleCategory;
  pricePerDay: number;
  pricePerHour?: number | null;
  condition: VehicleCondition;
  isAvailable: boolean;
  imageUrl?: string | null;
  location?: string | null;
}
export const getMyShops = () => get<Shop[]>("/owner/shops");
export const createShop = (input: ShopInput) => post<Shop>("/shops", input);
export const getOwnerStats = () => get<OwnerStats>("/owner/stats");
export const getOwnerBookings = (p: { status?: BookingStatus; page?: number; pageSize?: number }) =>
  get<Page<Booking>>("/owner/bookings", { status: p.status, page: p.page, page_size: p.pageSize });
export const addVehicle = (input: VehicleInput) => post<Vehicle>("/owner/vehicles", input);
export const updateVehicle = (id: string, changes: Partial<VehicleInput>) => patch<Vehicle>(`/vehicles/${id}`, changes);
export const deleteVehicle = async (id: string) => {
  await api.delete(`/vehicles/${id}`);
};
export async function uploadVehicleImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  return (await post<{ url: string }>("/vehicles/upload-image", form)).url;
}
export const getShopForecast = (shopId: string, days = 14) => get<DemandPoint[]>(`/forecast/shop/${shopId}`, { days });

// Admin
export const getDashboard = (range: Range) => get<Dashboard>("/admin/dashboard", { range });
export const getActivity = (limit = 12) => get<ActivityItem[]>("/admin/activity", { limit });
export const getInsights = (range: Range) => get<Insights>("/admin/insights", { range });
export const getAdminShops = (p: { q?: string; status?: ShopStatus; page: number; pageSize?: number }) =>
  get<Page<AdminShopRow>>("/admin/shops", { q: p.q || undefined, status: p.status, page: p.page, page_size: p.pageSize });
export const setShopStatus = (id: string, status: ShopStatus) => patch<AdminShopRow>(`/admin/shops/${id}/status`, { status });
export const getAdminBookings = (p: { q?: string; status?: BookingStatus; page: number; pageSize?: number }) =>
  get<Page<Booking>>("/admin/bookings", { q: p.q || undefined, status: p.status, page: p.page, page_size: p.pageSize });

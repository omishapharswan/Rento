"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import * as API from "@/lib/api";
import type { BookingStatus, Range, ShopStatus } from "@/lib/types";

export const keys = {
  vehicles: (q: API.VehicleQuery) => ["vehicles", q] as const,
  vehicle: (id: string) => ["vehicle", id] as const,
  cities: ["cities"] as const,
  recommendations: (personal: boolean) => ["recommendations", personal] as const,
  similar: (id: string) => ["similar", id] as const,
  shops: (p: object) => ["shops", p] as const,
  shop: (id: string) => ["shop", id] as const,
  shopReviews: (id: string) => ["shop-reviews", id] as const,
  myBookings: ["my-bookings"] as const,
  kyc: ["kyc"] as const,
  myShop: ["my-shop"] as const,
  ownerStats: ["owner-stats"] as const,
  ownerBookings: (p: object) => ["owner-bookings", p] as const,
  forecast: (id: string) => ["forecast", id] as const,
  dashboard: (r: Range) => ["admin", "dashboard", r] as const,
  activity: ["admin", "activity"] as const,
  insights: (r: Range) => ["admin", "insights", r] as const,
  adminShops: (p: object) => ["admin", "shops", p] as const,
  adminBookings: (p: object) => ["admin", "bookings", p] as const,
};

export const useVehicles = (q: API.VehicleQuery) =>
  useQuery({ queryKey: keys.vehicles(q), queryFn: () => API.searchVehicles(q), placeholderData: keepPreviousData });
export const useVehicle = (id: string) => useQuery({ queryKey: keys.vehicle(id), queryFn: () => API.getVehicle(id) });
export const useCities = () => useQuery({ queryKey: keys.cities, queryFn: API.getCities, staleTime: 10 * 60_000 });
export const useRecommendations = (personal: boolean) =>
  useQuery({ queryKey: keys.recommendations(personal), queryFn: () => API.getRecommendations(personal), staleTime: 5 * 60_000 });
export const useSimilar = (id: string) => useQuery({ queryKey: keys.similar(id), queryFn: () => API.getSimilar(id) });
export const useShops = (p: { lat?: number; lng?: number; q?: string }) =>
  useQuery({ queryKey: keys.shops(p), queryFn: () => API.getShops(p), placeholderData: keepPreviousData });
export const useShop = (id: string) => useQuery({ queryKey: keys.shop(id), queryFn: () => API.getShop(id) });
export const useShopReviews = (id: string) => useQuery({ queryKey: keys.shopReviews(id), queryFn: () => API.getShopReviews(id) });

export const useMyBookings = () => useQuery({ queryKey: keys.myBookings, queryFn: API.getMyBookings });
export const useKyc = (enabled = true) => useQuery({ queryKey: keys.kyc, queryFn: API.getKyc, enabled });

export const useMyShop = (enabled = true) =>
  useQuery({ queryKey: keys.myShop, queryFn: async () => (await API.getMyShops())[0] ?? null, enabled });
export const useOwnerStats = () => useQuery({ queryKey: keys.ownerStats, queryFn: API.getOwnerStats });
export const useOwnerBookings = (p: { status?: BookingStatus; page?: number; pageSize?: number }) =>
  useQuery({ queryKey: keys.ownerBookings(p), queryFn: () => API.getOwnerBookings(p), placeholderData: keepPreviousData });
export const useForecast = (shopId: string) =>
  useQuery({ queryKey: keys.forecast(shopId), queryFn: () => API.getShopForecast(shopId), staleTime: 30 * 60_000 });

export const useDashboard = (r: Range) =>
  useQuery({ queryKey: keys.dashboard(r), queryFn: () => API.getDashboard(r), placeholderData: keepPreviousData });
export const useActivity = () => useQuery({ queryKey: keys.activity, queryFn: () => API.getActivity(12) });
export const useInsights = (r: Range) =>
  useQuery({ queryKey: keys.insights(r), queryFn: () => API.getInsights(r), staleTime: 5 * 60_000 });
export const useAdminShops = (p: { q?: string; status?: ShopStatus; page: number }) =>
  useQuery({ queryKey: keys.adminShops(p), queryFn: () => API.getAdminShops({ ...p, pageSize: 8 }), placeholderData: keepPreviousData });
export const useAdminBookings = (p: { q?: string; status?: BookingStatus; page: number }) =>
  useQuery({ queryKey: keys.adminBookings(p), queryFn: () => API.getAdminBookings({ ...p, pageSize: 10 }), placeholderData: keepPreviousData });

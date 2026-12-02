import axios from "axios";
import { api } from "@/lib/api";

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: "user" | "owner" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface RegisterInput {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
  role: "user" | "owner";
}

const TOKEN_KEY = "rento_token";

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
    /* storage unavailable */
  }
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
    if (!err.response) return "Cannot reach the server. Is the backend running?";
  }
  return fallback;
}

export async function loginRequest(email: string, password: string): Promise<string> {
  const body = new URLSearchParams({ username: email, password });
  const res = await api.post<{ access_token: string }>("/auth/login", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return res.data.access_token;
}

export async function registerRequest(input: RegisterInput): Promise<void> {
  await api.post("/auth/register", input);
}

export async function fetchMe(): Promise<User> {
  const res = await api.get<User>("/auth/me");
  return res.data;
}

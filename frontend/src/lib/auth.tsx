"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import * as API from "@/lib/api";
import type { User } from "@/lib/types";

type Status = "loading" | "authed" | "anon";

interface AuthContextValue {
  user: User | null;
  status: Status;
  login: (email: string, password: string) => Promise<User>;
  signup: (input: { full_name: string; email: string; password: string }) => Promise<User>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Where each kind of account lands after logging in. */
export function homeFor(user: User): string {
  if (user.role === "admin") return "/admin";
  if (!user.role_chosen) return "/welcome";
  return user.role === "owner" ? "/owner" : "/vehicles";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  useEffect(() => {
    if (!API.getToken()) {
      setStatus("anon");
      return;
    }
    API.fetchMe()
      .then((me) => {
        setUserState(me);
        setStatus("authed");
      })
      .catch(() => {
        API.setToken(null);
        setStatus("anon");
      });
  }, []);

  const clearSession = useCallback(() => {
    API.setToken(null);
    setUserState(null);
    setStatus("anon");
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    const onExpired = () => {
      clearSession();
      toast.error("Your session expired. Please log in again.");
      const next = pathRef.current && pathRef.current !== "/" ? `?next=${encodeURIComponent(pathRef.current)}` : "";
      router.replace(`/login${next}`);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "rento_token" && !e.newValue) {
        clearSession();
        router.replace("/");
      }
    };
    window.addEventListener(API.SESSION_EXPIRED_EVENT, onExpired);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(API.SESSION_EXPIRED_EVENT, onExpired);
      window.removeEventListener("storage", onStorage);
    };
  }, [clearSession, router]);

  const login = useCallback(async (email: string, password: string) => {
    const token = await API.login(email.trim().toLowerCase(), password);
    API.setToken(token);
    const me = await API.fetchMe();
    setUserState(me);
    setStatus("authed");
    return me;
  }, []);

  const signup = useCallback(
    async (input: { full_name: string; email: string; password: string }) => {
      await API.register(input);
      return login(input.email, input.password);
    },
    [login]
  );

  const logout = useCallback(() => {
    clearSession();
    router.replace("/");
    toast.success("You have been logged out.");
  }, [clearSession, router]);

  const setUser = useCallback((u: User) => setUserState(u), []);

  const value = useMemo(
    () => ({ user, status, login, signup, logout, setUser }),
    [user, status, login, signup, logout, setUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

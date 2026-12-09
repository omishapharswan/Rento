"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { homeFor, useAuth } from "@/lib/auth";

/**
 * Signed-in people never see the marketing pages. Only acts on a session restored at page
 * load; fresh logins are redirected by the login and signup forms themselves.
 */
export default function PublicRedirect() {
  const { user, status } = useAuth();
  const router = useRouter();
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current || status === "loading") return;
    decided.current = true;
    if (user) router.replace(homeFor(user));
  }, [user, status, router]);
  return null;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import AuthCard from "@/components/landing/AuthCard";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to manage your rentals, your shop or the marketplace."
      footer={
        <>
          New to Rento?{" "}
          <Link href="/signup" className="-my-3 inline-block py-3 font-semibold text-brand hover:underline">Create an account</Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}

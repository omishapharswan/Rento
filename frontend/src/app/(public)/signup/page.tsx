import type { Metadata } from "next";
import Link from "next/link";
import AuthCard from "@/components/landing/AuthCard";
import SignupForm from "./SignupForm";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Rent vehicles or connect your rental shop. You will choose after signing up."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="-my-3 inline-block py-3 font-semibold text-brand hover:underline">Log in</Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}

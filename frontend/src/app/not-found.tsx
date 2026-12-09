import Logo from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-sand px-6 text-center">
      <Logo />
      <p className="mt-10 text-6xl font-bold text-brand">404</p>
      <h1 className="mt-3 text-2xl">This page took a wrong turn</h1>
      <p className="mt-2 max-w-sm text-slate-600">The page you are looking for does not exist or has moved.</p>
      <ButtonLink href="/" className="mt-8">Back to Rento</ButtonLink>
    </main>
  );
}

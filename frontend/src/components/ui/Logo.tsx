import Link from "next/link";

export default function Logo({ href = "/", className = "", wordClassName = "" }: { href?: string; className?: string; wordClassName?: string }) {
  return (
    <Link href={href} aria-label="Rento home" className={`group flex items-center gap-2.5 ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand to-brand-dark text-white shadow-glow transition-transform duration-300 group-hover:rotate-[-6deg]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
          <path d="M7 19V5h6a4 4 0 0 1 0 8H7M12 13l5 6" />
        </svg>
      </span>
      <span className={`text-xl font-semibold tracking-tight text-ink ${wordClassName}`}>Rento</span>
    </Link>
  );
}

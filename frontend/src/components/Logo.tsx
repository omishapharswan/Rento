import Link from "next/link";

export default function Logo({
  wordClassName = "",
  className = "",
}: {
  wordClassName?: string;
  className?: string;
}) {
  return (
    <Link href="/" aria-label="Rento home" className={`flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-lg font-bold text-white">
        R
      </span>
      <span className={`text-xl font-semibold tracking-tight text-ink ${wordClassName}`}>Rento</span>
    </Link>
  );
}
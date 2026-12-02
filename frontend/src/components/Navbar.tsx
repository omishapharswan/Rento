import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-sm">
            R
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">Rento</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="transition hover:text-indigo-600">Explore</Link>
          <a href="#how-it-works" className="transition hover:text-indigo-600">How it works</a>
          <a href="#shops" className="transition hover:text-indigo-600">Rental shops</a>
        </nav>

        <div className="flex items-center gap-2">
          <button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
            Log in
          </button>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
            List your shop
          </button>
        </div>
      </div>
    </header>
  );
}

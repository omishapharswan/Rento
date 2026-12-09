import Link from "next/link";
import Icon from "@/components/ui/Icon";

export default function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden px-4 py-10 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,#d7efe6,transparent)]" />
      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift lg:grid-cols-[1fr_0.9fr]">
        <div className="p-6 sm:p-10">
          <h1 className="text-2xl sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-7 text-center text-sm text-slate-600">{footer}</div>
        </div>
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand to-brand-dark p-10 text-white lg:flex">
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-mint/25 blur-3xl" />
          <p className="relative text-sm font-semibold uppercase tracking-[0.14em] text-mint">Rento</p>
          <div className="relative">
            <p className="text-3xl font-semibold leading-tight">Book vehicles from trusted shops near you.</p>
            <ul className="mt-6 space-y-3 text-white/85">
              {["Verified shops only", "Price shown before you book", "Track every booking live"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <Icon name="check" className="h-5 w-5 text-mint" strokeWidth={2.4} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <Link href="/" className="relative text-sm text-white/70 hover:text-white">← Back to home</Link>
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import CtaBand from "@/components/CtaBand";
import Icon, { type IconName } from "@/components/Icon";
import PageHeader from "@/components/PageHeader";

const steps = [
  {
    title: "Find a shop",
    tag: "Search",
    text: "Search by shop or vehicle, filter by type, or sort by distance from you. Every card shows rating, reviews and the starting price.",
  },
  {
    title: "Verify your ID once",
    tag: "KYC",
    text: "Complete a one-time identity check before your first booking. Rento keeps only your verification status and a provider reference, never your Aadhaar number or documents.",
  },
  {
    title: "Pick dates and request",
    tag: "Booking",
    text: "Choose pick-up and return times, see the estimated total, and send the request. The server confirms the final amount and blocks double bookings.",
  },
  {
    title: "Shop confirms",
    tag: "Owner",
    text: "The shop owner accepts or rejects your request from their dashboard. You can cancel pending or confirmed bookings before pick-up while they are unpaid.",
  },
  {
    title: "Pay and ride",
    tag: "Payment",
    text: "Pay securely through Razorpay once the booking is confirmed (test mode in this build). After the rental, leave a rating and review for the shop.",
  },
];

const trust: { icon: IconName; title: string; text: string }[] = [
  { icon: "idcard", title: "ID-verified renters", text: "Every renter passes a one-time KYC check before booking, so owners know who is renting." },
  { icon: "calendar", title: "No double bookings", text: "The database rejects overlapping bookings for the same vehicle, so two renters can never hold the same slot." },
  { icon: "star", title: "Honest ratings", text: "Reviews are tied to real bookings, and each review is scored for sentiment to keep shop rankings fair." },
];

const faqs = [
  {
    q: "Do I verify my ID every time I book?",
    a: "No. The ID check is one time. Once you are verified you can book any vehicle.",
  },
  {
    q: "Is my Aadhaar number or document stored?",
    a: "No. Rento stores only your verification status and a reference from the verification provider.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes, pending or confirmed bookings can be cancelled before pick-up. Bookings that are already paid cannot be cancelled online.",
  },
  {
    q: "How do I list my own shop?",
    a: "Create an account with the I own a shop option, then register your shop and add vehicles from the owner dashboard.",
  },
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageHeader
        eyebrow="Process"
        title={
          <>
            How it <span className="text-brand">works</span>
          </>
        }
      >
        <p className="max-w-md text-base text-slate-600">
          From search to ride in five steps, with ID checks and owner confirmation built in.
        </p>
      </PageHeader>

      <section className="px-4 py-10 sm:px-6 lg:px-10">
        <ol className="grid gap-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-2xl border border-line bg-white p-5 sm:gap-5 sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg sm:text-xl">{s.title}</h2>
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">{s.tag}</span>
                </div>
                <p className="mt-1.5 max-w-3xl text-slate-600">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line bg-white px-4 py-12 sm:px-6 lg:px-10">
        <h2 className="text-2xl sm:text-3xl">Built for trust</h2>
        <p className="mt-1.5 text-slate-600">Why renters and owners can rely on the platform.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {trust.map((t) => (
            <div key={t.title} className="rounded-2xl border border-line bg-sand p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon name={t.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-ink">{t.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-2xl sm:text-3xl">Common questions</h2>
            <Link
              href="/shops"
              className="mt-5 inline-block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
            >
              Browse shops
            </Link>
          </div>
          <div className="space-y-3 lg:col-span-8">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-line bg-white px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Icon
                    name="chevronRight"
                    className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-3 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
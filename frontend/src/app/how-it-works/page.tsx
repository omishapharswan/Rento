import Link from "next/link";
import CtaBand from "@/components/CtaBand";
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

const trust = [
  { title: "ID-verified renters", text: "Every renter passes a one-time KYC check before booking, so owners know who is renting." },
  { title: "No double bookings", text: "The database rejects overlapping bookings for the same vehicle, so two renters can never hold the same slot." },
  { title: "Honest ratings", text: "Reviews are tied to real bookings, and each review is scored for sentiment to keep shop rankings fair." },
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
        <p className="max-w-sm text-lg text-slate-600">
          From search to ride in five steps, with ID checks and owner confirmation built in.
        </p>
      </PageHeader>

      <section className="px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-4">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="grid items-center gap-4 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:grid-cols-12"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 font-display text-xl font-medium text-brand lg:col-span-1">
                {i + 1}
              </span>
              <div className="lg:col-span-4">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{s.tag}</span>
                <h2 className="mt-3 text-2xl sm:text-3xl">{s.title}</h2>
              </div>
              <p className="text-slate-600 lg:col-span-7">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-white px-4 py-14 sm:px-6 lg:px-10">
        <h2 className="text-3xl sm:text-4xl">Built for trust</h2>
        <p className="mt-2 text-slate-500">Why renters and owners can rely on the platform.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {trust.map((t) => (
            <div key={t.title} className="rounded-2xl border border-line bg-sand p-7">
              <h3 className="text-lg font-semibold text-ink">{t.title}</h3>
              <p className="mt-2 text-slate-600">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-3xl sm:text-4xl">Common questions</h2>
            <Link
              href="/shops"
              className="mt-6 inline-block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:text-brand"
            >
              Browse shops
            </Link>
          </div>
          <div className="space-y-3 lg:col-span-8">
            {faqs.map((f) => (
              <details key={f.q} className="rounded-2xl border border-line bg-white px-6 py-4">
                <summary className="cursor-pointer text-lg font-medium text-ink">{f.q}</summary>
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
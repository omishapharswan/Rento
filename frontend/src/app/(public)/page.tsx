import type { Metadata } from "next";
import Hero from "@/components/landing/Hero";
import { ButtonLink } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { DEMO_ACCOUNTS } from "@/lib/demo";

export const metadata: Metadata = { title: "Rento | Rent scooters, bikes and cars from local shops" };

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: "sparkles", title: "Smart search", body: "Type what you need in plain words, like “scooter under 500 for 2 days in Delhi”, and Rento sets the filters for you." },
  { icon: "shield", title: "Verified shops only", body: "Every shop passes an ID, licence and GST check and admin approval before its vehicles go live." },
  { icon: "wallet", title: "Clear pricing", body: "Hourly and daily rates with the total shown before you request. No surprises at pickup." },
  { icon: "bolt", title: "Requests in seconds", body: "Pick dates, confirm, and the shop gets your request instantly. Track every status in one place." },
  { icon: "grid", title: "Shop dashboard", body: "Owners list vehicles with photos, accept or decline bookings and watch their earnings grow." },
  { icon: "chart", title: "Live analytics", body: "Admins see bookings, success rate, revenue and a funnel, with AI-written insights on top." },
];

const STEPS = [
  { icon: "search" as IconName, title: "Search", body: "Filter by vehicle type, price and city, or just describe the ride you want." },
  { icon: "calendar" as IconName, title: "Request", body: "Choose pickup and return times, check the price summary and send the request." },
  { icon: "car" as IconName, title: "Ride", body: "The shop confirms, you pay in test mode, pick up the keys and go." },
];

export default function LandingPage() {
  return (
    <>
      <Hero />

      <section id="about" className="container-page py-20 sm:py-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">What is Rento</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">One marketplace for every local rental shop</h2>
          <p className="mt-4 text-lg text-slate-600">
            Small rental shops are hard to find online and harder to compare. Rento brings their scooters, motorbikes, cars and
            cycles into one place, so riders book with confidence and shops fill their fleet.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {[
            { icon: "user" as IconName, title: "For riders", points: ["Compare vehicles across shops", "See the full price up front", "Manage and cancel bookings online"] },
            { icon: "store" as IconName, title: "For shop owners", points: ["Go live after a quick demo KYC", "Accept requests from your phone", "Track earnings at a glance"] },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <div className="h-full rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Icon name={c.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl">{c.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-slate-700">
                      <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" strokeWidth={2.4} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="features" className="scroll-mt-20 bg-white py-20 sm:py-24">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">Features</p>
            <h2 className="mt-3 text-3xl sm:text-4xl">Everything a rental needs, nothing it doesn’t</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.06}>
                <div className="group h-full rounded-3xl border border-line bg-sand/60 p-6 transition-[box-shadow,transform,background-color] duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lift">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand shadow-card transition-colors group-hover:bg-brand group-hover:text-white">
                    <Icon name={f.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="container-page scroll-mt-20 py-20 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">How it works</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">From search to ride in three steps</h2>
        </Reveal>
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent md:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <li className="relative flex flex-col items-center text-center">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-white shadow-glow">
                  <Icon name={s.icon} className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-brand shadow-card">{i + 1}</span>
                </span>
                <h3 className="mt-5 text-xl">{s.title}</h3>
                <p className="mt-2 max-w-xs text-slate-600">{s.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section id="demo" className="container-page scroll-mt-20 pb-20 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/40 blur-3xl" />
            <div aria-hidden="true" className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-mint/20 blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center [&>*]:min-w-0">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-mint">Try it now</p>
                <h2 className="mt-3 text-3xl sm:text-4xl">Explore with a demo account</h2>
                <p className="mt-4 max-w-lg text-white/75">
                  No sign-up needed. Jump in as a renter to book a ride, or as a shop owner to accept requests. You can also create your own account.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href="/signup" size="lg" variant="secondary" className="border-0">Create an account</ButtonLink>
                  <ButtonLink href="/login" size="lg" variant="ghost" className="text-white hover:bg-white/10">Log in</ButtonLink>
                </div>
              </div>
              <div className="grid gap-3">
                {(["renter", "shop"] as const).map((k) => (
                  <a
                    key={k}
                    href={`/login?demo=${k}`}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-mint">
                      <Icon name={k === "renter" ? "user" : "store"} className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{DEMO_ACCOUNTS[k].label}</span>
                      <span className="block break-all text-sm text-white/60">{DEMO_ACCOUNTS[k].email}</span>
                      <span className="block text-sm text-white/60">Password: {DEMO_ACCOUNTS[k].password}</span>
                    </span>
                    <Icon name="arrowRight" className="h-5 w-5 text-white/60 transition-transform group-hover:translate-x-1" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

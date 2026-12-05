import Link from "next/link";

export default function CtaBand() {
  return (
    <section className="px-4 pb-14 pt-2 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-6 rounded-2xl bg-brand px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:py-12">
        <div>
          <h2 className="text-2xl sm:text-3xl">Own a rental shop? List it on Rento.</h2>
          <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">
            Register your shop, add your vehicles and accept bookings from one dashboard.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand transition-colors hover:bg-sand"
          >
            List your shop
          </Link>
          <Link
            href="/how-it-works"
            className="rounded-full border border-white/50 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            How it works
          </Link>
        </div>
      </div>
    </section>
  );
}
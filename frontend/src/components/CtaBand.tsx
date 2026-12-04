import Link from "next/link";

export default function CtaBand() {
  return (
    <section className="px-4 pt-4 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-8 rounded-3xl bg-brand px-8 py-12 text-white sm:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-16">
        <h2 className="text-3xl sm:text-5xl">
          Own a rental shop?
          <br />
          List it on Rento.
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-full bg-white px-7 py-3.5 font-semibold text-brand transition-colors hover:bg-sand"
          >
            List your shop
          </Link>
          <Link
            href="/how-it-works"
            className="rounded-full border border-white/40 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-white/10"
          >
            How it works
          </Link>
        </div>
      </div>
    </section>
  );
}
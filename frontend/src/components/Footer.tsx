import Link from "next/link";

const cols = [
  {
    title: "Explore",
    links: [
      ["/", "Home"],
      ["/shops", "Rental shops"],
      ["/vehicles", "All vehicles"],
      ["/how-it-works", "How it works"],
    ],
  },
  {
    title: "Account",
    links: [
      ["/login", "Log in"],
      ["/register", "Create account"],
      ["/bookings", "My bookings"],
      ["/kyc", "Verify ID"],
    ],
  },
  {
    title: "Owners",
    links: [
      ["/register", "List your shop"],
      ["/owner", "Owner dashboard"],
      ["/owner/shops/new", "Register a shop"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="grid gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand font-display text-xl font-medium text-white">
              R
            </span>
            <span className="font-display text-2xl font-medium text-ink">Rento</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            Vehicle rental discovery, ID-verified booking and fleet management in one place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold text-ink">{c.title}</p>
              <ul className="mt-4 space-y-3">
                {c.links.map(([href, label]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-slate-500 transition-colors hover:text-brand">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center justify-between gap-2 border-t border-line px-4 py-5 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-10">
        <p>&copy; {new Date().getFullYear()} Rento</p>
        <p>B.Tech CSE (AI &amp; ML) capstone project</p>
      </div>
    </footer>
  );
}
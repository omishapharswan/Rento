import Logo from "@/components/ui/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white pb-safe">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-slate-600">A vehicle rental marketplace connecting riders with verified local shops.</p>
        </div>
        <div className="text-sm text-slate-500 sm:text-right">
          <p>College project demo. Payments and ID checks run in test mode.</p>
          <p className="mt-1">© {new Date().getFullYear()} Rento</p>
        </div>
      </div>
    </footer>
  );
}

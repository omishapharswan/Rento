import type { ReactNode } from "react";

export default function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-line bg-white">
      <div className="flex flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl lg:text-4xl">{title}</h1>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </section>
  );
}
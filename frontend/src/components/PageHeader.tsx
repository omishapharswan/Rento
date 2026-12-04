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
      <div className="flex flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-14">
        <div>
          <p className="text-sm font-medium text-brand">{eyebrow}</p>
          <h1 className="mt-2 text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </section>
  );
}
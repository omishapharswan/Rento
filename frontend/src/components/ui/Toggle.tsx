"use client";

import { motion } from "framer-motion";

export default function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex h-11 w-14 items-center justify-center disabled:opacity-50"
    >
      <span className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors ${checked ? "justify-end bg-brand" : "justify-start bg-slate-300"}`}>
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 35 }} className="h-6 w-6 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { errorMessage, smartSearch } from "@/lib/api";
import { CATEGORY_LABEL, money } from "@/lib/format";
import type { SmartFilters } from "@/lib/types";

const EXAMPLES = ["scooter under 500 for 2 days in Delhi", "SUV for the weekend in Mumbai", "royal enfield in Manali"];

export default function SmartSearch({ onApply }: { onApply: (f: SmartFilters) => void }) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SmartFilters | null>(null);

  async function run(text: string) {
    const q = text.trim();
    if (q.length < 3) {
      toast.error("Describe the ride you need, e.g. “bike in Goa under 1000”");
      return;
    }
    setBusy(true);
    try {
      const f = await smartSearch(q);
      setResult(f);
      onApply(f);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    run(query);
  }

  const chips = result
    ? [
        result.category && CATEGORY_LABEL[result.category],
        result.maxPrice && `under ${money(result.maxPrice)}/day`,
        result.city,
        result.days && `${result.days} day${result.days > 1 ? "s" : ""}`,
        result.hours && `${result.hours} hr`,
      ].filter(Boolean)
    : [];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-4 text-white shadow-glow sm:p-6">
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-mint/25 blur-2xl" />
      <div className="relative">
        <p className="flex items-center gap-2 text-sm font-semibold text-mint">
          <Icon name="sparkles" className="h-4 w-4" />
          Smart search
        </p>
        <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="smart" className="sr-only">Describe the ride you need</label>
          <input
            id="smart"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “scooter under 500 for 2 days in Delhi”"
            className="h-12 min-w-0 shrink-0 rounded-xl sm:flex-1 sm:shrink border border-white/20 bg-white/10 px-4 text-white outline-none transition-colors placeholder:text-white/60 focus:border-white/60 focus:bg-white/15"
          />
          <Button type="submit" variant="secondary" loading={busy} className="h-12 border-0 text-brand shadow-none hover:bg-brand-soft">
            {!busy && <Icon name="search" className="h-4 w-4" />}
            Find rides
          </Button>
        </form>
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="chips" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-white/70">Understood:</span>
              {chips.length ? chips.map((c) => <span key={String(c)} className="rounded-full bg-white/15 px-2.5 py-0.5 font-medium">{c}</span>) : <span className="text-white/80">no specific filters, showing everything</span>}
              <span className="ml-auto text-xs text-white/60">{result.source === "llm" ? "AI parsed" : "Quick parse"}</span>
            </motion.div>
          ) : (
            <motion.div key="ex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setQuery(ex);
                    run(ex);
                  }}
                  className="h-9 shrink-0 rounded-full border border-white/20 px-3 text-xs font-medium text-white/85 transition-colors hover:bg-white/10"
                >
                  {ex}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

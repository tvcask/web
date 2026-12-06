"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { mutate } from "@/lib/mutate";
import { WATCH_REGIONS } from "@/lib/regions";
import { toast } from "@/lib/toast";

/** Saves on change, like the switches around it. No Save button to forget. */
export function RegionSelect({ initial }: { initial: string }) {
  const [region, setRegion] = useState(initial);
  const [saved, setSaved] = useState(false);

  function change(next: string) {
    const previous = region;
    setRegion(next);
    setSaved(false);
    mutate("me/settings", "PATCH", { watchRegion: next })
      .then(() => setSaved(true))
      .catch(() => {
        setRegion(previous);
        toast("Could not update your region. Try again.");
      });
  }

  return (
    <div className="surface rounded-[14px] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="watchRegion" className="text-sm font-bold text-white">Watch region</label>
        <p role="status" className="text-xs font-semibold text-[var(--accent-text)]">{saved ? "Saved" : ""}</p>
      </div>
      <p className="mt-0.5 text-xs leading-5 text-white/45">Which streaming services show on title pages.</p>
      <div className="relative mt-3">
        <select
          id="watchRegion"
          value={region}
          onChange={(e) => change(e.target.value)}
          className="cask-focus h-11 w-full appearance-none rounded-[10px] border border-white/10 bg-[#151518] px-3 pr-10 text-sm font-semibold text-white outline-none transition focus:border-white/20"
        >
          {WATCH_REGIONS.map((r) => (
            <option key={r.code} value={r.code}>{r.flag} {r.name}</option>
          ))}
        </select>
        <HugeiconsIcon icon={ArrowDown01Icon} className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-white/45" />
      </div>
    </div>
  );
}

"use client";

import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { mutate } from "@/lib/mutate";
import { toast } from "@/lib/toast";

export type PublicSection = "publicFavoriteShows" | "publicFavoriteMovies" | "publicFavoritePeople";

// The eye on a favourites section of your own profile: whether that section is on
// your public page. Flips at once and rolls back if the save fails.
export function PublicSectionToggle({ section, label, initial }: { section: PublicSection; label: string; initial: boolean }) {
  const [shown, setShown] = useState(initial);

  function toggle() {
    const next = !shown;
    setShown(next);
    mutate("me/settings", "PATCH", { [section]: next })
      .then(() => toast(next ? `${label} are on your public page` : `${label} hidden from your public page`))
      .catch(() => {
        setShown(!next);
        toast("Couldn't save your change. Try again.");
      });
  }

  const hint = shown ? `${label} are on your public page. Hide them` : `${label} are hidden from your public page. Show them`;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={hint}
      title={hint}
      aria-pressed={shown}
      className={`cask-focus grid size-8 place-items-center rounded-full transition hover:bg-white/[0.08] active:scale-[0.94] ${shown ? "text-white/55 hover:text-white" : "text-white/30 hover:text-white/70"}`}
    >
      <HugeiconsIcon icon={shown ? ViewIcon : ViewOffSlashIcon} className="size-[18px]" />
    </button>
  );
}

"use client";

import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import type { FavoritePerson } from "@/lib/data";
import { mutate } from "@/lib/mutate";
import { toast } from "@/lib/toast";

// Flips at once and rolls back if the save fails, like the title page's heart.
export function FavoritePersonButton({ person, initial }: { person: FavoritePerson; initial: boolean }) {
  const [favorite, setFavorite] = useState(initial);

  function toggle() {
    const next = !favorite;
    setFavorite(next);
    mutate(`me/people/${person.id}`, next ? "PUT" : "DELETE").catch(() => {
      setFavorite(!next);
      toast("Couldn't save your change. Try again.");
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={favorite ? `Remove ${person.name} from favorites` : `Add ${person.name} to favorites`}
      aria-pressed={favorite}
      className={`cask-focus grid size-11 shrink-0 place-items-center rounded-full transition active:scale-[0.94] ${favorite ? "bg-[var(--accent)]/15 text-[var(--accent-text)]" : "bg-white/[0.06] text-white/85 hover:bg-white/[0.11]"}`}
    >
      <HugeiconsIcon icon={FavouriteIcon} className={favorite ? "size-5 fill-current" : "size-5"} />
    </button>
  );
}

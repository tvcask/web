import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";

import type { FavoritePerson } from "@/lib/data";

// Round portraits, the same look as a title's cast.
export function PeopleRail({
  title,
  people,
  returnTo,
  action
}: {
  title: string;
  people: FavoritePerson[];
  returnTo: string;
  action?: React.ReactNode;
}) {
  if (people.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <HugeiconsIcon icon={FavouriteIcon} className="size-4 fill-current" style={{ color: "var(--accent-text)" }} aria-hidden />
        <h2 className="display text-lg text-white">{title}</h2>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
      <div className="nos -mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
        {people.map((person) => (
          <Link
            key={person.id}
            href={`/app/people/${person.id}?returnTo=${encodeURIComponent(returnTo)}`}
            className="lift w-[84px] shrink-0 text-center"
          >
            <div className="relative mx-auto size-[72px] overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/10">
              {person.profileUrl ? (
                <Image src={person.profileUrl} alt="" fill sizes="72px" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-lg font-extrabold text-white/45">
                  {(person.name.trim()[0] ?? "?").toUpperCase()}
                </div>
              )}
            </div>
            <p className="mt-2 truncate text-xs font-bold text-white/80">{person.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

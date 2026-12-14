import Link from "next/link";
import { AddToLibraryButton } from "@/components/titles/add-to-library-button";
import { Poster } from "@/components/titles/poster";
import { Avatar } from "@/components/ui/avatar";
import imageLoader from "@/lib/image-loader";
import type { Title } from "@/lib/services/types";

export function MediaRail({
  title,
  items,
  trackedTitleIds = [],
  returnTo,
  seeAllHref,
  personById
}: {
  title: string;
  items: Title[];
  trackedTitleIds?: string[];
  returnTo?: string;
  seeAllHref?: string;
  /** Who each title is with, keyed by title ID: face and name, like "From friends". */
  personById?: Record<string, { name: string; profileUrl?: string }>;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section>
      {title ? (
      <div className="mb-3.5 flex items-baseline justify-between">
        <h2 className="display text-lg text-white">{title}</h2>
        {seeAllHref ? (
          <Link href={seeAllHref} className="text-meta font-bold text-white/45 transition hover:text-white">
            See all
          </Link>
        ) : null}
      </div>
      ) : null}
      <div className="nos flex gap-3.5 overflow-x-auto pb-1">
        {items.map((item) => {
          const href = returnTo
            ? `/app/titles/${item.id}?returnTo=${encodeURIComponent(returnTo)}`
            : `/app/titles/${item.id}`;
          const tracked = trackedTitleIds.includes(item.id);
          const person = personById?.[item.id];
          return (
            <div key={item.id} className="relative w-[148px] shrink-0">
              <Link href={href} className="block lift" aria-label={person ? `${item.title}, with ${person.name}` : undefined}>
                <div className="overflow-hidden rounded-[14px]">
                  <Poster src={item.posterUrl} title={item.title} className="rounded-[14px]" sizes="(max-width: 640px) 100px, 148px" />
                </div>
                {person ? (
                  <div className="mt-2 flex items-center gap-1.5">
                    {/* Stored at w500. A 20px face only needs TMDB's smallest file. */}
                    <Avatar
                      src={person.profileUrl ? imageLoader({ src: person.profileUrl, width: 92 }) : null}
                      name={person.name}
                      size={20}
                      className="shrink-0"
                    />
                    <p className="truncate text-meta font-bold text-white/80">{person.name}</p>
                  </div>
                ) : null}
              </Link>
              <div className="absolute right-2.5 top-2.5">
                <AddToLibraryButton titleId={item.id} title={item.title} tracked={tracked} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

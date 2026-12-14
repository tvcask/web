import Link from "next/link";
import { AddToLibraryButton } from "@/components/titles/add-to-library-button";
import { Poster } from "@/components/titles/poster";
import type { Title } from "@/lib/services/types";

export function MediaRail({
  title,
  items,
  trackedTitleIds = [],
  returnTo,
  seeAllHref,
  captionById
}: {
  title: string;
  items: Title[];
  trackedTitleIds?: string[];
  returnTo?: string;
  seeAllHref?: string;
  /** A line under each poster, keyed by title ID: why it's in this rail. */
  captionById?: Record<string, string>;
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
          const caption = captionById?.[item.id];
          return (
            <div key={item.id} className="relative w-[148px] shrink-0">
              <Link href={href} className="block lift" aria-label={caption ? `${item.title}, ${caption}` : undefined}>
                <div className="overflow-hidden rounded-[14px]">
                  <Poster src={item.posterUrl} title={item.title} className="rounded-[14px]" sizes="(max-width: 640px) 100px, 148px" />
                </div>
                {caption ? <p className="mt-2 truncate px-0.5 text-meta font-semibold text-white/50">{caption}</p> : null}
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

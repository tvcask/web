import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";

import { activityLabel } from "@/components/social/feed-card";
import { Avatar } from "@/components/ui/avatar";
import type { DiscoverSection } from "@/lib/data";
import type { Title } from "@/lib/services/types";
import type { FeedItem } from "@/lib/social";

export type Featured = { title: Title; label: string };

const FEATURED_COUNT = 5;

// Top of trending shows and trending movies, interleaved. Labels name the kind
// ("Trending show") without a rank: alternating #1, #1, #2 read as a jumbled
// ranking. Same rule as the iPhone app.
export function pickFeatured(trending: DiscoverSection[]): Featured[] {
  const lists = trending.map((section) =>
    section.items.filter((t) => t.backdropUrl).map((title) => ({ title, label: section.title.replace(/s$/, "") }))
  );
  const out: Featured[] = [];
  for (let i = 0; out.length < FEATURED_COUNT && lists.some((l) => i < l.length); i++) {
    for (const list of lists) {
      if (i < list.length && out.length < FEATURED_COUNT) out.push(list[i]);
    }
  }
  return out;
}

/** The page's lead: big cards that snap, with the next one peeking in. */
export function FeaturedCarousel({ items }: { items: Featured[] }) {
  return (
    <div className="nos -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-px-5 px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8">
      {items.map(({ title, label }, i) => (
        <Link
          key={title.id}
          href={`/app/titles/${title.id}?returnTo=${encodeURIComponent("/app/explore")}`}
          className="cask-focus group relative aspect-[16/9] w-[86%] shrink-0 snap-start overflow-hidden rounded-[22px] bg-white/[0.04] ring-1 ring-white/[0.08] transition active:scale-[0.99] sm:w-[560px]"
        >
          {/* The cards sit side by side, so the browser fetches all five at
              once and they split a phone connection. The first one is the
              one people see: it goes first, the rest yield to it. */}
          <Image
            src={title.backdropUrl ?? ""}
            alt=""
            fill
            // 60vw on phones caps the density near 2x: a w780 file for a
            // 335px card. Three-times screens would otherwise pull w1280
            // (2.4x the bytes) for no visible difference.
            sizes="(max-width: 640px) 60vw, 560px"
            priority={i === 0}
            fetchPriority={i === 0 ? "high" : "low"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <p className="text-xxs font-extrabold uppercase tracking-[0.1em]" style={{ color: "var(--accent-text)" }}>
              {label}
            </p>
            <p className="display mt-1 line-clamp-2 text-2xl leading-tight text-white sm:text-3xl">{title.title}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function GenreChips({ sections }: { sections: DiscoverSection[] }) {
  return (
    <div className="nos -mx-5 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8">
      {sections.map((section) => (
        <Link
          key={section.kind}
          href={`/app/browse/${section.kind}`}
          className="cask-focus shrink-0 rounded-full bg-white/[0.06] px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/[0.08] transition hover:bg-white/[0.11] active:scale-[0.97]"
        >
          {section.title}
        </Link>
      ))}
    </div>
  );
}

export function SectionHeader({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between">
      <h2 className="display text-xl text-white">{title}</h2>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-0.5 text-sm font-extrabold transition hover:opacity-80"
          style={{ color: "var(--accent-text)" }}
        >
          All
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" strokeWidth={2.5} />
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Friends' activity where people decide what to watch. Someone who follows
 * nobody gets a way to find people instead of an empty row.
 */
export function FriendsRail({ items }: { items: FeedItem[] }) {
  const cards = items.filter((item) => item.kind === "title" && item.title && item.actors[0]).slice(0, 10);

  if (cards.length === 0) {
    return (
      <section className="surface rounded-[22px] p-6">
        <h2 className="display text-xl text-white">From friends</h2>
        <p className="mt-1.5 text-sm text-white/55">Follow a few people to see what they are watching.</p>
        <Link
          href="/app/people"
          className="cask-focus mt-4 inline-flex rounded-full bg-white/[0.08] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/[0.13] active:scale-[0.97]"
        >
          Find people
        </Link>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader title="From friends" href="/app/explore?tab=feed" />
      <div className="nos -mx-5 flex gap-3.5 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
        {cards.map((item) => {
          const title = item.title!;
          const actor = item.actors[0];
          const name = actor.name || actor.username;
          const art = title.backdropUrl || title.posterUrl;
          return (
            <Link
              key={item.id}
              href={`/app/titles/${title.id}?returnTo=${encodeURIComponent("/app/explore")}`}
              className="cask-focus group w-[260px] shrink-0 rounded-[16px]"
            >
              <div className="relative aspect-[16/9] overflow-hidden rounded-[16px] bg-white/[0.05] ring-1 ring-white/[0.06]">
                {art ? (
                  <Image src={art} alt="" fill sizes="(max-width: 640px) 180px, 260px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                ) : null}
              </div>
              <p className="mt-2.5 truncate text-body font-extrabold text-white">{title.title}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <Avatar src={actor.avatarUrl} name={name} size={20} />
                <p className="truncate text-meta text-white/55">
                  <span className="font-bold text-white/80">{name}</span> {activityLabel(actor)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

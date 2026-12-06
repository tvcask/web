"use client";

import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkCircle02Icon, Loading03Icon, Tick02Icon } from '@hugeicons/core-free-icons';

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Poster } from "@/components/titles/poster";
import { MARKED_EVENT, UpNextCard } from "@/components/titles/up-next-card";
import { useCompleteFromLibrary, useLibrary } from "@/lib/query/library";
import type { UserTitleWithTitle } from "@/lib/services/types";

export function InfiniteLibrary({
  type,
  view,
  status,
  favorite,
  queue = false,
  initial,
  total,
  returnTo
}: {
  type: "show" | "movie";
  view: "grid" | "list";
  status?: string;
  favorite?: boolean;
  /** The Shows screen's action queue, rather than a browsable library page. */
  queue?: boolean;
  initial: UserTitleWithTitle[];
  total: number;
  returnTo: string;
}) {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useLibrary({ type, status, favorite, initial, total });
  const { markComplete, removeLocally } = useCompleteFromLibrary(type, status, favorite);
  const items = data.pages.flatMap((page) => page.items);
  // Grid and list are layouts for the same queue, so it holds only what someone
  // might watch next. Completed and dropped are both finished with, for opposite
  // reasons. The nextEpisode guard also hides legacy completed records with
  // incomplete episode rows from before completed shows populated their watched
  // history.
  const visibleItems = queue
    ? items.filter(
        (item) => item.status !== "completed" && item.status !== "dropped" && item.nextEpisode != null
      )
    : items;

  // Same infinite-scroll UX as before: observe a sentinel, pull the next page.
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) {
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "700px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      {queue && visibleItems.length === 0 && !hasNextPage ? (
        <div className="surface mx-auto max-w-2xl rounded-[16px] p-8 text-center">
          <h2 className="display text-xl text-white">You&apos;re all caught up</h2>
          <p className="mt-2 text-white/50">Nothing left to watch right now. New episodes will show up here.</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
          {visibleItems.map((item) => {
            const progress = item.episodeCount > 0
              ? Math.max(0, Math.min(1, (item.episodeCount - item.remaining) / item.episodeCount))
              : 0;

            return (
              <Link
                key={item.id}
                href={`/app/titles/${item.title.id}?returnTo=${encodeURIComponent(returnTo)}`}
                className="relative block overflow-hidden rounded-[14px] lift"
              >
                <Poster src={item.title.posterUrl} title={item.title.title} className="rounded-[14px]" />
                {type === "show" ? (
                  <span
                    className="pointer-events-none absolute inset-x-2 bottom-2 h-[3px] overflow-hidden rounded-full bg-white/25"
                    aria-hidden="true"
                  >
                    <span
                      className="block h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : type === "show" ? (
        <ShowList items={visibleItems} returnTo={returnTo} onComplete={removeLocally} />
      ) : (
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] } }}
              >
                <MovieRow item={item} returnTo={returnTo} onMarkComplete={markComplete.mutate} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {hasNextPage ? <div ref={sentinelRef} className="h-12" /> : null}
      {isFetchingNextPage ? (
        <div className="mt-4 flex justify-center">
          <HugeiconsIcon icon={Loading03Icon} className="size-5 animate-spin text-white/40" />
        </div>
      ) : null}
    </>
  );
}

// The same split the app makes: the freshest shows with episodes left are
// "watch next", the rest have gone stale. Caught-up shows (no aired episode
// left) drop off both watchlist layouts entirely.
const WATCH_NEXT_COUNT = 3;

function ShowList({
  items,
  returnTo,
  onComplete
}: {
  items: UserTitleWithTitle[];
  returnTo: string;
  onComplete: (id: string) => void;
}) {
  const withNext = items.filter((item) => item.nextEpisode != null);
  const [lead, ...alsoWatching] = withNext.slice(0, WATCH_NEXT_COUNT);
  const stale = withNext.slice(WATCH_NEXT_COUNT);

  const group = (groupItems: UserTitleWithTitle[]) => (
    <AnimatePresence mode="popLayout" initial={false}>
      {groupItems.map((item) => (
        <motion.div
          key={item.id}
          layout
          exit={{ opacity: 0, height: 0, transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] } }}
          style={{ overflow: "hidden" }}
        >
          <UpNextCard item={item} returnTo={returnTo} onComplete={onComplete} />
        </motion.div>
      ))}
    </AnimatePresence>
  );

  return (
    <div className="mx-auto max-w-2xl">
      {lead ? (
        <>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={lead.id} layout exit={{ opacity: 0, transition: { duration: 0.2 } }}>
              <UpNextCard item={lead} returnTo={returnTo} onComplete={onComplete} hero />
            </motion.div>
          </AnimatePresence>
          <CheckHint />
        </>
      ) : null}

      {alsoWatching.length > 0 ? (
        <>
          <h2 className="display mb-3 mt-8 text-[24px] text-white">Also watching</h2>
          <div className="flex flex-col gap-3">{group(alsoWatching)}</div>
        </>
      ) : null}

      {stale.length > 0 ? (
        <>
          <h2 className="display mb-3 mt-8 text-[24px] text-white">Haven&apos;t watched for a while</h2>
          <div className="flex flex-col gap-3">{group(stale)}</div>
        </>
      ) : null}
    </div>
  );
}

const HINT_KEY = "tvcask_hint_check_seen";

// The ring is the main action and has no label. Explain it once, until the
// first episode is marked. Same key name as the iPhone app.
function CheckHint() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(HINT_KEY)) return;
    setShow(true);
    const dismiss = () => {
      localStorage.setItem(HINT_KEY, "1");
      setShow(false);
    };
    window.addEventListener(MARKED_EVENT, dismiss);
    return () => window.removeEventListener(MARKED_EVENT, dismiss);
  }, []);
  if (!show) return null;
  return (
    <p className="mt-3 flex items-center gap-2 px-1 text-[14px] font-medium text-white/60">
      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-[18px] shrink-0" style={{ color: "var(--accent-text)" }} />
      Finished an episode? Mark it with the circle.
    </p>
  );
}

function MovieRow({
  item,
  returnTo,
  onMarkComplete
}: {
  item: UserTitleWithTitle;
  returnTo: string;
  onMarkComplete: (item: UserTitleWithTitle) => void;
}) {
  const href = `/app/titles/${item.title.id}?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div className="flex items-center gap-4 overflow-hidden rounded-[20px] bg-white/5 pr-4">
      <Link href={href} className="w-[64px] shrink-0 self-stretch overflow-hidden">
        <Poster src={item.title.posterUrl} title={item.title.title} className="h-full rounded-none" />
      </Link>
      <Link href={href} className="min-w-0 flex-1 py-3.5">
        <p className="truncate text-[16px] font-extrabold text-white">{item.title.title}</p>
        <p className="mt-0.5 text-[13px] font-medium text-white/50">{item.title.year ?? "Movie"}</p>
      </Link>
      {item.status === "completed" ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-full" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
          <HugeiconsIcon icon={Tick02Icon} className="size-4" />
        </span>
      ) : (
        <button
          onClick={() => onMarkComplete(item)}
          className="cask-focus grid size-8 shrink-0 place-items-center rounded-full text-transparent transition hover:text-[color:var(--accent-text)]"
          style={{ boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.25)" }}
          aria-label={`Mark ${item.title.title} watched`}
        >
          <HugeiconsIcon icon={Tick02Icon} className="size-4" />
        </button>
      )}
    </div>
  );
}

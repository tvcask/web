import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, PlusSignIcon, Settings01Icon, UserAdd01Icon, ViewIcon } from '@hugeicons/core-free-icons';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TitleRail } from "@/components/titles/title-rail";
import { PeopleRail } from "@/components/people/people-rail";
import { ListCard } from "@/components/lists/list-card";
import { ShareButton, type ShareBlocker } from "@/components/public-page/share-button";
import { PublicSectionToggle } from "@/components/public-page/public-section-toggle";
import { enablePublicPageAction } from "@/app/actions";
import { publicPagePath } from "@/lib/public-page-paths";
import { getCurrentUser } from "@/lib/auth/session";
import { ProfileHero, heroActionClass, heroControlClass } from "@/components/social/profile-hero";
import { Suspense } from "react";
import { getBadges, getFavoritePeople, getLibrary, getLibraryPage, getList, getLists, getSettings, getStats, type UserList, type UserListDetail } from "@/lib/data";
import { duration } from "@/lib/dates";

export default async function ProfilePage() {
  // One round of requests. Shows and movies are only counted here (the tiles),
  // so a one-row page is enough to read each total.
  const [user, stats, badges, showsPage, moviesPage, favorites, lists, settings, favoritePeople] = await Promise.all([
    getCurrentUser(),
    getStats(),
    getBadges(),
    getLibraryPage({ type: "show", limit: 1 }),
    getLibraryPage({ type: "movie", limit: 1 }),
    getLibrary({ favorite: true, limit: 40 }),
    getLists(),
    getSettings(),
    getFavoritePeople()
  ]);

  const shareBlocker: ShareBlocker | undefined = settings.privateProfile
    ? {
        title: "Your profile is private",
        message: "A private profile stays hidden from everyone, including on your public page. Turn it off in settings to share it.",
        href: "/app/settings",
        hrefLabel: "Privacy settings"
      }
    : settings.publicPage
      ? undefined
      : {
          title: "Turn on your public page?",
          message: "Anyone with the link will be able to see your name, bio, links, public lists and favorites. Never your history or stats.",
          confirmLabel: "Turn on and share",
          confirm: enablePublicPageAction
        };

  // The eyes only mean something while the page is live.
  const pageLive = settings.publicPage && !settings.privateProfile && Boolean(user?.username);
  const displayName = user?.name || user?.email?.split("@")[0] || "you";
  const favShows = favorites.filter((item) => item.title.type !== "movie");
  const favMovies = favorites.filter((item) => item.title.type === "movie");
  const showCount = showsPage.total;
  const movieCount = moviesPage.total;
  const hasLibrary = showsPage.total + moviesPage.total > 0;

  // One number leads, the rest support it. Same layout as the iPhone app.
  const statTiles = [
    { label: "Episodes", value: stats.episodesWatched.toLocaleString(), accent: false },
    { label: "TV time", value: duration(stats.tvTimeMinutes), accent: false },
    { label: "Movie time", value: duration(stats.movieTimeMinutes), accent: false },
    { label: "Completed", value: String(stats.completedTitles), accent: true }
  ];

  return (
    <div className="mx-auto max-w-[1300px] space-y-7">
      <ProfileHero
        name={displayName}
        username={user?.username}
        avatarUrl={user?.avatarUrl}
        level={badges.level}
        levelProgress={badges.xpIntoLevel / Math.max(badges.xpForNext, 1)}
        followerCount={user?.followerCount}
        followingCount={user?.followingCount}
        action={
          <Link href="/app/profile/edit" className={heroActionClass}>
            Edit profile
          </Link>
        }
        controls={
          <>
            {user?.username ? (
              <Link
                href={`/app/u/${user.username}?preview=1`}
                aria-label="See your profile as others see it"
                title="See your profile as others see it"
                className={heroControlClass}
              >
                <HugeiconsIcon icon={ViewIcon} className="size-[18px]" />
              </Link>
            ) : null}
            {user?.username ? (
              <ShareButton
                path={publicPagePath(user.username)}
                title={displayName}
                iconOnly
                className={heroControlClass}
                blocker={shareBlocker}
              />
            ) : null}
            <Link href="/app/people" aria-label="Find people" className={heroControlClass}>
              <HugeiconsIcon icon={UserAdd01Icon} className="size-[18px]" />
            </Link>
            <Link href="/app/settings" aria-label="Settings" className={heroControlClass}>
              <HugeiconsIcon icon={Settings01Icon} className="size-[18px]" />
            </Link>
          </>
        }
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Link
          href="/app/profile/stats"
          className="cask-focus group surface block rounded-[18px] p-5 transition hover:bg-white/[0.05] active:scale-[0.995]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">Time watched</p>
              <p className="display mt-1 text-4xl leading-none text-white">
                {duration(stats.tvTimeMinutes + stats.movieTimeMinutes)}
              </p>
            </div>
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-5 shrink-0 text-white/35 transition-transform group-hover:translate-x-0.5 group-hover:text-white/60" />
          </div>
          <div className="mt-5 grid grid-cols-4 gap-3">
            {statTiles.map((tile) => (
              <div key={tile.label} className="min-w-0">
                <p className="eyebrow truncate">{tile.label}</p>
                <p className="display mt-1 truncate text-lg" style={{ color: tile.accent ? "var(--accent-text)" : "#fff" }}>
                  {tile.value}
                </p>
              </div>
            ))}
          </div>
        </Link>

        {/* The whole library is one tap away. Its rails repeated the Shows and
            Movies pages, so they are tiles now and favourites lead instead. */}
        <div className="grid grid-cols-2 gap-3">
          <LibraryTile label="Shows" count={showCount} href="/app/library?type=show" />
          <LibraryTile label="Movies" count={movieCount} href="/app/library?type=movie" />
        </div>
      </div>

      {favShows.length > 0 ? (
        <TitleRail
          returnTo="/app/profile"
          title="Favorite shows"
          heart
          href="/app/library?type=show&favorite=true"
          items={favShows.map((i) => i.title)}
          action={pageLive ? <PublicSectionToggle section="publicFavoriteShows" label="Favorite shows" initial={settings.publicFavoriteShows ?? true} /> : null}
        />
      ) : null}
      {favMovies.length > 0 ? (
        <TitleRail
          returnTo="/app/profile"
          title="Favorite movies"
          heart
          href="/app/library?type=movie&favorite=true"
          items={favMovies.map((i) => i.title)}
          action={pageLive ? <PublicSectionToggle section="publicFavoriteMovies" label="Favorite movies" initial={settings.publicFavoriteMovies ?? true} /> : null}
        />
      ) : null}
      <PeopleRail
        title="Favorite people"
        people={favoritePeople}
        returnTo="/app/profile"
        action={pageLive ? <PublicSectionToggle section="publicFavoritePeople" label="Favorite people" initial={settings.publicFavoritePeople ?? true} /> : null}
      />
      {/* List cards need each list's posters, one request per list. Streamed,
          so they never hold up the rest of the profile. */}
      <Suspense fallback={<ListsSkeleton count={Math.min(lists.length, 6)} />}>
        <ListsSection lists={lists} />
      </Suspense>

      {!hasLibrary ? (
        <div className="surface rounded-[16px] p-8">
          <h2 className="display text-xl text-white">Your profile is empty.</h2>
          <p className="mt-2 max-w-md text-white/50">Track shows and movies to fill in your stats and favorites.</p>
          <Button asChild className="mt-5">
            <Link href="/app/explore">Explore titles</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function LibraryTile({ label, count, href }: { label: string; count: number; href: string }) {
  return (
    <Link
      href={href}
      className="cask-focus group surface flex flex-col justify-between rounded-[18px] p-5 transition hover:bg-white/[0.05] active:scale-[0.98]"
    >
      <HugeiconsIcon icon={ArrowRight01Icon} className="size-5 self-end text-white/35 transition-transform group-hover:translate-x-0.5 group-hover:text-white/60" />
      <div>
        <p className="display text-3xl leading-none text-white">{count.toLocaleString()}</p>
        <p className="mt-1.5 text-sm font-semibold text-white/55">{label}</p>
      </div>
    </Link>
  );
}

function ListsSkeleton({ count }: { count: number }) {
  return (
    <section>
      <div className="mb-3 h-7 w-24 rounded-md bg-white/[0.05]" />
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: Math.max(count, 1) }).map((_, i) => (
          <div key={i} className="surface h-[118px] animate-pulse rounded-[14px]" />
        ))}
      </div>
    </section>
  );
}

async function ListsSection({ lists: all }: { lists: UserList[] }) {
  const total = all.length;
  const lists = (await Promise.all(all.slice(0, 6).map((list) => getList(list.id)))).filter(Boolean) as UserListDetail[];
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="display text-lg text-white">Lists</h2>
        <span className="rounded-full bg-white/8 px-2 py-0.5 text-xxs font-bold text-white/45">{total}</span>
        <Link
          href="/app/lists/new"
          className="ml-auto grid size-8 place-items-center rounded-full border border-white/12 text-white/70 transition hover:bg-white/5 hover:text-white"
          aria-label="Create list"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
        </Link>
        {total > lists.length ? (
          <Link href="/app/lists" className="text-white/40 transition hover:text-white" aria-label="All lists">
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-5" />
          </Link>
        ) : null}
      </div>

      {lists.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {lists.map((list) => <ListCard key={list.id} list={list} />)}
        </div>
      ) : (
        <div className="surface rounded-[14px] p-5">
          <p className="text-sm text-white/55">Create custom lists for themes, rankings, or watch plans.</p>
          <Button asChild className="mt-4">
            <Link href="/app/lists/new">Create list</Link>
          </Button>
        </div>
      )}
    </section>
  );
}


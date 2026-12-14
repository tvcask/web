import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PublicShell } from "@/components/public-page/public-shell";
import { ShareButton } from "@/components/public-page/share-button";
import { Poster } from "@/components/titles/poster";
import { Avatar } from "@/components/ui/avatar";
import { getPublicProfile, publicListPath, publicPagePath, socialLinks, type PublicPerson, type PublicTitle } from "@/lib/public-page";
import { publicPersonPath, publicTitlePath } from "@/lib/public-urls";
import { site } from "@/lib/site";

type Params = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { handle } = await params;
  const profile = await getPublicProfile(handle);
  if (!profile) return { title: `Not found | ${site.displayName}`, robots: { index: false, follow: false } };

  const title = `${profile.name} (@${profile.username}) | ${site.displayName}`;
  const description = profile.bio || `What ${profile.name} is watching and recommending on ${site.displayName}.`;
  return {
    title,
    description,
    // For sharing with people, not for search results.
    robots: { index: false, follow: false },
    alternates: { canonical: publicPagePath(profile.username) },
    openGraph: { title, description, type: "profile", url: publicPagePath(profile.username), siteName: site.displayName },
    twitter: { card: "summary_large_image", title, description }
  };
}

export default async function PublicProfilePage({ params }: Params) {
  const { handle } = await params;
  const profile = await getPublicProfile(handle);
  if (!profile) notFound();

  const links = socialLinks(profile);
  const totalTitles = profile.lists.reduce((n, list) => n + list.itemCount, 0);
  // The cover is their taste rather than a stock gradient: the first poster of
  // each list, then the second of each, until the strip is full.
  const backdrop = profile.lists
    .flatMap((list) => list.titles.slice(0, 3).map((title, i) => ({ title, i })))
    .sort((a, b) => a.i - b.i)
    .map(({ title }) => title)
    .filter((title) => title.posterUrl)
    .slice(0, 9);

  return (
    <PublicShell>
      {/* Edge to edge on phones, like the app's profile; a card on wider screens. */}
      <section className="relative -mx-5 -mt-8 overflow-hidden sm:mx-0 sm:mt-0 sm:rounded-[28px] sm:bg-white/[0.03] sm:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[270px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_35%,transparent)] sm:h-[260px]">
          {backdrop.length > 0 ? (
            <div className="absolute -left-10 -top-10 flex h-[280px] -rotate-6 gap-2.5 opacity-50">
              {backdrop.map((title) => (
                <div key={title.id} className="relative aspect-[2/3] h-full shrink-0 overflow-hidden rounded-[12px]">
                  {/* Faded and masked, so a small file is plenty. */}
                  <Image src={title.posterUrl ?? ""} alt="" fill sizes="92px" className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(42,31,20,0.35), rgba(8,8,10,0.55))" }}
          />
        </div>

        {/* A quiet icon in the corner, the way the app places its controls.
            Visitors rarely share someone else's page, so it shouldn't lead. */}
        <div className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] z-10 sm:right-5 sm:top-5">
          <ShareButton
            path={publicPagePath(profile.username)}
            title={`${profile.name} on ${site.displayName}`}
            iconOnly
            className="cask-focus grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/60 active:scale-[0.94]"
          />
        </div>
        <div className="relative px-5 pb-6 pt-[150px] sm:px-8 sm:pb-7 sm:pt-[150px]">
          <Avatar src={profile.avatarUrl} name={profile.name} size={88} className="shrink-0 ring-4 ring-[#0b0a09] sm:ring-[#0e0c0a]" />
          <h1 className="display mt-3.5 break-words text-3xl leading-tight text-white sm:mt-4 sm:text-4xl">{profile.name}</h1>
          <p className="mt-0.5 text-body font-semibold text-white/45">@{profile.username}</p>
          {profile.bio ? <p className="mt-3 max-w-[520px] break-words text-body leading-6 text-white/75">{profile.bio}</p> : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {profile.lists.length > 0 ? (
              <span className="text-white/55">
                <strong className="font-extrabold text-white">{profile.lists.length}</strong>{" "}
                {profile.lists.length === 1 ? "list" : "lists"} ·{" "}
                <strong className="font-extrabold text-white">{totalTitles.toLocaleString()}</strong> titles
              </span>
            ) : null}
            {links.map((link) => (
              // Written by a stranger: no referrer trust, and no SEO credit for spam.
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="nofollow ugc noopener noreferrer"
                className="font-bold transition hover:underline"
                style={{ color: "var(--accent-text)" }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <FavoriteTitles title="Favorite shows" titles={profile.favoriteShows ?? []} />
      <FavoriteTitles title="Favorite movies" titles={profile.favoriteMovies ?? []} />
      <FavoritePeople people={profile.favoritePeople ?? []} />

      <section className="mt-10">
        <h2 className="display mb-4 text-xl text-white">Lists</h2>
        {profile.lists.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {profile.lists.map((list) => (
              <Link
                key={list.id}
                href={publicListPath(list.id)}
                className="cask-focus surface group block overflow-hidden rounded-[18px] transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.05] active:scale-[0.98] sm:rounded-[20px]"
              >
                {/* A fan of the first posters reads as "a list" at a glance and
                    previews what is in it. Three on phones, five on wider screens. */}
                <PosterFan titles={list.titles.slice(0, 3)} className="flex h-[118px] sm:hidden" width={60} />
                <PosterFan titles={list.titles.slice(0, 5)} className="hidden h-[150px] sm:flex" width={78} />
                <div className="px-3.5 pb-3.5 pt-1.5 sm:px-4 sm:pb-4 sm:pt-2">
                  <p className="line-clamp-2 text-body font-extrabold leading-snug text-white sm:truncate sm:text-base">{list.name}</p>
                  <p className="mt-0.5 text-meta font-semibold text-white/45">
                    {list.itemCount.toLocaleString()} {list.itemCount === 1 ? "title" : "titles"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="surface rounded-[20px] p-6 text-body text-white/50">No public lists yet.</p>
        )}
      </section>
    </PublicShell>
  );
}

// Hidden sections come back empty, so an empty one simply isn't drawn.
function FavoriteTitles({ title, titles }: { title: string; titles: PublicTitle[] }) {
  if (titles.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="display mb-4 text-xl text-white">{title}</h2>
      {/* Phones bleed the row off the screen edge. Inside the desktop column it
          fades out instead, so a cut poster reads as "scroll for more". */}
      <div className="nos -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 sm:pr-16 sm:[mask-image:linear-gradient(to_right,black_88%,transparent)]">
        {titles.map((t) => (
          <Link
            key={t.id}
            href={publicTitlePath(t)}
            className="cask-focus lift w-[104px] shrink-0 sm:w-[120px]"
          >
            <Poster src={t.posterUrl} title={t.title} sizes="120px" className="rounded-[12px]" />
            <p className="mt-2 truncate text-meta font-bold text-white/75">{t.title}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FavoritePeople({ people }: { people: PublicPerson[] }) {
  if (people.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="display mb-4 text-xl text-white">Favorite people</h2>
      {/* Portraits carry the same weight as the poster rows above on desktop, and
          the column is exactly a portrait wide so the first one sits on the page edge. */}
      <div className="nos -mx-5 flex gap-4 overflow-x-auto px-5 pb-1 sm:mx-0 sm:gap-6 sm:px-0 sm:pr-16 sm:[mask-image:linear-gradient(to_right,black_88%,transparent)]">
        {people.map((person) => (
          <Link key={person.id} href={publicPersonPath(person)} className="cask-focus lift w-[84px] shrink-0 text-center sm:w-[112px]">
            <div className="relative mx-auto size-[72px] overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/10 sm:size-[112px]">
              {person.profileUrl ? (
                <Image src={person.profileUrl} alt="" fill sizes="(min-width: 640px) 112px, 72px" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-lg font-extrabold text-white/45">
                  {(person.name.trim()[0] ?? "?").toUpperCase()}
                </div>
              )}
            </div>
            <p className="mt-2 truncate text-xs font-bold text-white/80 sm:mt-2.5 sm:text-meta">{person.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PosterFan({
  titles,
  width,
  className
}: {
  titles: { id: string; title: string; posterUrl?: string | null }[];
  width: number;
  className: string;
}) {
  return (
    <div
      className={`relative items-end justify-center overflow-hidden pt-4 [mask-image:linear-gradient(to_bottom,black_70%,transparent)] ${className}`}
    >
      {titles.map((title, i) => {
        const offset = i - (titles.length - 1) / 2;
        return (
          <div
            key={title.id}
            className="shrink-0"
            style={{
              width,
              marginInline: -width * 0.15,
              transform: `rotate(${offset * 6}deg) translateY(${Math.abs(offset) * 8 + 10}px)`,
              zIndex: 10 - Math.round(Math.abs(offset))
            }}
          >
            <Poster
              src={title.posterUrl}
              title={title.title}
              sizes={`${width}px`}
              className="rounded-[10px] shadow-[0_8px_24px_rgba(0,0,0,0.55)] ring-1 ring-black/40 transition-transform duration-300 group-hover:-translate-y-1.5"
            />
          </div>
        );
      })}
    </div>
  );
}

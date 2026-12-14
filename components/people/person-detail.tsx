import Image from "next/image";

import { Biography } from "@/components/people/biography";
import Link from "next/link";

import { CreditGrid, type CreditCard } from "@/components/people/credit-grid";
import { Poster } from "@/components/titles/poster";
import { DetailDrawerTitle } from "@/components/ui/detail-drawer";
import { FavoritePersonButton } from "@/components/people/favorite-person-button";
import { getFavoritePeople, getPerson, getPersonCredits, type CreditedTitle } from "@/lib/data";
import { byYear, knownFor } from "@/lib/known-for";
import { publicTitlePath } from "@/lib/public-urls";

type PersonDetailProps = {
  id: string;
  mode: "app" | "public";
  character?: string;
  titleId?: string;
  returnTo?: string;
};

function formatPersonDates(birthday?: string, deathday?: string): string {
  if (!birthday) return "";
  const format = (value: string) =>
    new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(
      new Date(`${value}T00:00:00Z`)
    );
  return deathday ? `${format(birthday)} – ${format(deathday)}` : `Born ${format(birthday)}`;
}

function titleHref(id: string, title: string, mode: PersonDetailProps["mode"], returnTo?: string): string {
  if (mode === "public") return publicTitlePath({ id, title });
  const params = new URLSearchParams({ fromDetail: "1" });
  if (returnTo?.startsWith("/app/")) params.set("returnTo", returnTo);
  const query = params.toString();
  return `/app/titles/${id}${query ? `?${query}` : ""}`;
}

export async function PersonDetail({ id, mode, character, titleId, returnTo }: PersonDetailProps) {
  // The public page has no session, and a failed lookup only hides the heart.
  const [person, credits, favorites] = await Promise.all([
    getPerson(id),
    getPersonCredits(id),
    mode === "app" ? getFavoritePeople().catch(() => null) : Promise.resolve(null)
  ]);
  if (!person) {
    return <p className="p-8 text-white/55">Actor not found.</p>;
  }

  const toCard = (credit: CreditedTitle): CreditCard => ({
    id: credit.id,
    href: titleHref(credit.id, credit.title, mode, returnTo),
    title: credit.title,
    posterUrl: credit.posterUrl,
    character: credit.character,
    year: credit.year
  });
  // The title you came from is the one place you already know them from.
  const elsewhere = credits.filter((credit) => credit.id !== titleId);
  const top = knownFor(elsewhere);
  // Their best-known work is the backdrop, the way a title page leads with its art.
  const cover = knownFor(credits, credits.length).find((credit) => credit.backdropUrl)?.backdropUrl;
  const facts = [formatPersonDates(person.birthday, person.deathday), person.placeOfBirth].filter(Boolean).join(" · ");
  const series = byYear(elsewhere.filter((credit) => credit.type !== "movie")).map(toCard);
  const movies = byYear(elsewhere.filter((credit) => credit.type === "movie")).map(toCard);

  return (
    <article className="pb-10">
      <DetailDrawerTitle>{person.name}</DetailDrawerTitle>
      <div className="relative h-[190px] bg-white/[0.03] sm:h-[220px]" aria-hidden>
        {cover ? <Image src={cover} alt="" fill sizes="(max-width: 640px) 60vw, 720px" className="object-cover opacity-55" priority /> : null}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#0a0a0c]/60 to-[#0a0a0c]" />
      </div>

      <div className="relative -mt-20 flex items-end gap-4 px-5 sm:-mt-24 sm:gap-5 sm:px-8">
        <div className="relative h-[150px] w-[112px] shrink-0 overflow-hidden rounded-[18px] bg-white/[0.06] shadow-xl shadow-black/40 ring-1 ring-white/10 sm:h-[176px] sm:w-[132px]">
          {person.profileUrl ? (
            <Image src={person.profileUrl} alt={person.name} fill sizes="(min-width: 640px) 132px, 112px" className="object-cover" priority />
          ) : (
            <div className="grid h-full place-items-center text-3xl font-extrabold text-white/45">
              {(person.name.trim()[0] ?? "?").toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 pb-1">
          <h1 className="display text-3xl leading-tight text-white">{person.name}</h1>
          {character ? <p className="mt-1 text-sm font-bold leading-5 text-[var(--accent-text)]">as {character}</p> : null}
          {facts ? <p className="mt-2 text-meta leading-5 text-white/50">{facts}</p> : null}
        </div>
        {favorites ? (
          <div className="pb-1">
            <FavoritePersonButton
              person={{ id: String(person.id), name: person.name, profileUrl: person.profileUrl }}
              initial={favorites.some((p) => p.id === String(person.id))}
            />
          </div>
        ) : null}
      </div>

      <div className="px-5 sm:px-8">
        {top.length > 0 ? (
          <section className="mt-8">
            <h2 className="display mb-3 text-lg text-white">Known for</h2>
            <div className="nos -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
              {top.map(toCard).map((credit) => (
                <Link key={credit.id} href={credit.href} className="lift w-[112px] shrink-0">
                  <Poster src={credit.posterUrl} title={credit.title} alt={`${credit.title} poster`} className="rounded-[12px]" sizes="112px" />
                  <p className="mt-2 truncate text-xs font-bold text-white">{credit.title}</p>
                  {credit.character ? <p className="truncate text-xxs text-white/40">{credit.character}</p> : null}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="display mb-2 text-lg text-white">Biography</h2>
          <Biography text={person.biography?.trim() || "No biography is available yet."} />
        </section>

        <CreditGrid label="Series" credits={series} />
        <CreditGrid label="Movies" credits={movies} />
      </div>
    </article>
  );
}

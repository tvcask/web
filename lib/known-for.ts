import type { CreditedTitle } from "@/lib/data";

// TMDB doesn't pass cast order through for these credits, so rank by how many
// people rated the title. A series counts in full only for a main role: one
// guest spot on Law & Order shouldn't outrank Severance. A movie credit counts
// for a third, since nothing says whether it was a lead or a cameo.
// ponytail: vote-count proxy. Use TMDB's cast order or popularity if the API
// ever returns it.
const MAIN_ROLE_EPISODES = 20;
const MOVIE_WEIGHT = 0.35;

function score(credit: CreditedTitle): number {
  const votes = credit.ratingCount ?? 0;
  if (credit.type === "movie") return votes * MOVIE_WEIGHT;
  return (votes * Math.min(credit.episodeCount ?? 1, MAIN_ROLE_EPISODES)) / MAIN_ROLE_EPISODES;
}

export function knownFor(credits: CreditedTitle[], count = 8): CreditedTitle[] {
  return [...credits].sort((a, b) => score(b) - score(a)).slice(0, count);
}

/** Newest first, the way a filmography reads. Undated titles go last. */
export function byYear(credits: CreditedTitle[]): CreditedTitle[] {
  return [...credits].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}

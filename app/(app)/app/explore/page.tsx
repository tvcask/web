import Link from "next/link";
import { AddToLibraryButton } from "@/components/titles/add-to-library-button";
import { MediaRail } from "@/components/titles/media-rail";
import { Poster } from "@/components/titles/poster";
import { SearchBox } from "@/components/titles/search-box";
import { FeedList } from "@/components/social/feed-list";
import { FeaturedCarousel, FriendsRail, GenreChips, pickFeatured, SectionHeader } from "@/components/titles/explore-sections";
import { getDiscover, getFavoritePeopleTitles, getTrackedIds, searchTitles, type DiscoverSection, type FavoritePeopleTitle } from "@/lib/data";
import { getFeed, type FeedItem } from "@/lib/social";

// Discover returns the big rails first (trending, popular), then genre and
// origin rails. The big ones stay rails, the rest become chips, so the page
// ends before people stop scrolling. Same layout as the iPhone app.
const RAIL_COUNT = 4;

export default async function ExplorePage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const { q = "", tab } = await searchParams;
  const query = q.trim();
  const following = tab === "feed";
  const returnTo = query
    ? `/app/explore?q=${encodeURIComponent(query)}`
    : following
      ? "/app/explore?tab=feed"
      : "/app/explore";

  // Only the mode being rendered pays for its data. A search fetches neither
  // the rails nor the feed. ?tab=feed is the full feed behind "From friends".
  const [results, sections, trackedTitleIds, feed, peopleTitles] = await Promise.all([
    query ? searchTitles(query) : Promise.resolve([]),
    query || following ? Promise.resolve([]) : getDiscover(),
    getTrackedIds(),
    query ? Promise.resolve({ items: [] }) : getFeed(),
    // A failure here only hides one rail, so it doesn't take Explore down.
    query || following ? Promise.resolve([]) : getFavoritePeopleTitles().catch(() => [])
  ]);

  return (
    <div className="mx-auto max-w-[1300px]">
      {/* Pinned under the top nav so search and the tabs stay reachable while
          the feed scrolls. -mx/-mt swallow main's padding so cards cannot peek
          through the gap when stuck. */}
      <header className="mb-6">
        {following && !query ? (
          <Link href="/app/explore" className="mb-2 inline-block text-sm font-bold text-white/50 transition hover:text-white">
            ‹ Explore
          </Link>
        ) : null}
        <h1 className="display text-4xl leading-tight text-white">{following && !query ? "From friends" : "Explore"}</h1>
        {/* Desktop searches from the top nav. */}
        <div className="mt-4 md:hidden">
          <SearchBox initialQuery={query} size="md" className="w-full" />
        </div>
      </header>

      {query ? (
        <div className="space-y-5">
          <h1 className="display text-xl text-white">
            Results for <span style={{ color: "var(--accent-text)" }}>&ldquo;{query}&rdquo;</span>
          </h1>
          {results.length === 0 ? (
            <p className="surface rounded-[14px] p-6 text-white/50">No results for “{query}”.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
              {results.map((title) => {
                const href = `/app/titles/${title.id}?returnTo=${encodeURIComponent(returnTo)}`;
                return (
                  <div key={title.id} className="relative">
                    <Link href={href} className="block overflow-hidden rounded-[12px] lift">
                      <Poster src={title.posterUrl} title={title.title} className="rounded-[12px]" />
                    </Link>
                    <div className="absolute right-2 top-2">
                      <AddToLibraryButton
                        titleId={title.id}
                        title={title.title}
                        tracked={trackedTitleIds.includes(title.id)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-7">
          {following ? (
            <FeedList initial={feed} trackedTitleIds={trackedTitleIds} />
          ) : sections.some((section) => section.items.length > 0) ? (
            <DiscoverBody sections={sections} feed={feed.items} peopleTitles={peopleTitles} trackedTitleIds={trackedTitleIds} />
          ) : (
            <div className="surface rounded-[16px] p-8 text-center">
              <p className="display text-lg text-white">Nothing to explore right now.</p>
              <p className="mt-2 text-sm text-white/50">
                Recommendations couldn&apos;t be loaded. Try searching for a title in the header.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DiscoverBody({
  sections: all,
  feed,
  peopleTitles,
  trackedTitleIds
}: {
  sections: DiscoverSection[];
  feed: FeedItem[];
  peopleTitles: FavoritePeopleTitle[];
  trackedTitleIds: string[];
}) {
  const sections = all.filter((section) => section.items.length > 0);
  const featured = pickFeatured(sections.slice(0, 2));
  // Rails skip whatever the carousel already shows.
  const featuredIds = new Set(featured.map((f) => f.title.id));
  const rails = sections
    .slice(0, RAIL_COUNT)
    .map((s) => ({ ...s, items: s.items.filter((t) => !featuredIds.has(t.id)) }));
  const genres = sections.slice(RAIL_COUNT);
  const rail = (section: DiscoverSection) => (
    <section key={section.kind}>
      <SectionHeader title={section.title} href={`/app/browse/${section.kind}`} />
      <MediaRail title="" items={section.items} trackedTitleIds={trackedTitleIds} returnTo="/app/explore" />
    </section>
  );

  return (
    <div className="space-y-9">
      <div className="space-y-5">
        {featured.length > 0 ? <FeaturedCarousel items={featured} /> : null}
        {genres.length > 0 ? <GenreChips sections={genres} /> : null}
      </div>
      {rails.slice(0, 1).map(rail)}
      <FriendsRail items={feed} />
      <MediaRail
        title="With people you love"
        items={peopleTitles}
        trackedTitleIds={trackedTitleIds}
        returnTo="/app/explore"
        captionById={Object.fromEntries(peopleTitles.map((t) => [t.id, `with ${t.with.name}`]))}
      />
      {rails.slice(1).map(rail)}
    </div>
  );
}

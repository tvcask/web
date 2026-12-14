import { api, ApiError } from "@/lib/api";
import type { CastMember, Episode, Title, TitleCast, UserTitle, UserTitleWithTitle, WatchProvider } from "@/lib/services/types";

export type DiscoverSection = { title: string; kind: string; items: Title[] };

export function normalizeDiscoverSections(value: unknown): DiscoverSection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((section) => {
    if (
      !section ||
      typeof section !== "object" ||
      typeof section.title !== "string" ||
      typeof section.kind !== "string"
    ) {
      return [];
    }
    return [{ ...section, items: Array.isArray(section.items) ? section.items : [] } as DiscoverSection];
  });
}
export type CollectionPage = { title: string; items: Title[]; page: number; hasMore: boolean };

export async function getCollection(kind: string, page = 1): Promise<CollectionPage> {
  const res = await api<CollectionPage>(`/v1/titles/collection?kind=${encodeURIComponent(kind)}&page=${page}`);
  return { title: res.title ?? "", items: res.items ?? [], page: res.page ?? page, hasMore: Boolean(res.hasMore) };
}
export type CalendarEpisode = Episode & { title: Title | null };
export type Calendar = {
  today: CalendarEpisode[];
  thisWeek: CalendarEpisode[];
  later: CalendarEpisode[];
  // Flat air-date-sorted list the browser groups locally. Absent on older APIs.
  episodes?: CalendarEpisode[];
};

export type Stats = {
  episodesWatched: number;
  moviesWatched: number;
  showsWatched: number;
  completedTitles: number;
  favorites: number;
  tvTimeMinutes: number;
  movieTimeMinutes: number;
  topGenres: { name: string; count: number; shows: number; movies: number }[];
  libraryStatus: { status: string; count: number }[];
  releaseDecades: { decade: number; count: number }[];
};

export type Settings = {
  theme: string;
  titlesInLanguage: boolean;
  privateProfile: boolean;
  publicPage: boolean;
  // Each favourites section on the public page. On unless the owner hides it.
  publicFavoriteShows: boolean;
  publicFavoriteMovies: boolean;
  publicFavoritePeople: boolean;
  followAlerts: boolean;
  newEpisodeAlerts: boolean;
  badgeAlerts: boolean;
  premiereReminders: boolean;
  weeklyDigest: boolean;
  watchRegion: string;
};

export type TitleDetail = Title & {
  episodes: Episode[];
  cast: CastMember[];
  watchRegion: string;
  watchProviders: WatchProvider[];
  watchProviderLink?: string;
  watchProviderAttribution: string;
  episodeMetadataAttribution?: string;
  episodeMetadataUrl?: string;
};
export type Person = {
  id: string;
  name: string;
  biography?: string;
  profileUrl?: string;
  birthday?: string;
  deathday?: string;
  placeOfBirth?: string;
  knownFor?: string;
};
export type EpisodeDetail = {
  episode: Episode;
  title: Title;
  metadataAttribution?: string;
  metadataUrl?: string;
};
export type MyTitle = { tracked: boolean; userTitle?: UserTitle; watched: string[] };

export type LibraryQuery = { type?: "show" | "movie"; status?: string; favorite?: boolean; limit?: number; offset?: number };
export type LibraryPage = { items: UserTitleWithTitle[]; total: number; limit: number; offset: number };
export type UserList = {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  importedFrom?: string | null;
  externalId?: string | null;
  itemCount?: number;
  createdAt: string;
  updatedAt: string;
};
export type UserListItem = {
  id: string;
  listId: string;
  titleId: string;
  position: number;
  title: Title;
};
export type UserListDetail = UserList & { items: UserListItem[] };

function libraryPath({ type, status, favorite, limit, offset }: LibraryQuery = {}): string {
  const p = new URLSearchParams();
  if (type) p.set("type", type);
  if (status) p.set("status", status);
  if (favorite) p.set("favorite", "true");
  if (limit != null) p.set("limit", String(limit));
  if (offset != null) p.set("offset", String(offset));
  const qs = p.toString();
  return `/v1/me/library${qs ? `?${qs}` : ""}`;
}

export async function getLibraryPage(q: LibraryQuery = {}): Promise<LibraryPage> {
  const res = await api<LibraryPage>(libraryPath(q));
  return { items: res.items ?? [], total: res.total ?? 0, limit: res.limit ?? 0, offset: res.offset ?? 0 };
}

export async function getLibrary(q: LibraryQuery = {}): Promise<UserTitleWithTitle[]> {
  return (await getLibraryPage(q)).items;
}

// Every title id in the library, however big it is. Use this to mark posters as
// tracked. A capped library page undercounts heavy users and ships whole rows.
export async function getTrackedIds(): Promise<string[]> {
  const res = await api<{ ids: string[] }>("/v1/me/tracked-ids");
  return res.ids ?? [];
}

export async function getLists(): Promise<UserList[]> {
  const res = await api<{ lists: UserList[] }>("/v1/me/lists");
  return res.lists ?? [];
}

// Resolves through the shared endpoint rather than /v1/me/lists/:id, so one
// route serves both your own lists and the public ones on someone else's
// profile. The API decides: yours, or public and its owner visible to you.
export async function getList(id: string): Promise<UserListDetail | null> {
  try {
    return await api<UserListDetail>(`/v1/lists/${id}`);
  } catch (e) {
    // Only a 404 means "no such list", which includes one that is private and
    // not yours. A 500 or a timeout must not render as "page not found".
    if (!(e instanceof ApiError) || e.status !== 404) {
      throw e;
    }
    return null;
  }
}

export async function getCalendar(): Promise<Calendar> {
  return api<Calendar>("/v1/me/calendar");
}

export async function getDiscover(): Promise<DiscoverSection[]> {
  const res = await api<{ sections: unknown }>("/v1/titles/discover");
  return normalizeDiscoverSections(res.sections);
}

export async function getStats(): Promise<Stats> {
  return api<Stats>("/v1/me/stats");
}

// Achievement badge, computed server-side. `art` is a shared illustration motif
// and `tier` (bronze|silver|gold|amber) tints the medallion; `progress` is the
// current metric, capped at `target`.
export type Badge = {
  key: string;
  name: string;
  description: string;
  art: string;
  tier: string;
  category?: BadgeCategory;
  earned: boolean;
  progress: number;
  target: number;
};
export type BadgeCategory = "getting-started" | "watching" | "collecting" | "curation-milestones";
export type BadgesResult = {
  // Profile level from lifetime XP; xpIntoLevel/xpForNext drive the progress bar.
  level: number;
  xp: number;
  xpIntoLevel: number;
  xpForNext: number;
  earned: number;
  total: number;
  badges: Badge[];
};

export async function getBadges(): Promise<BadgesResult> {
  return api<BadgesResult>("/v1/me/badges");
}

// A title someone appeared in. It is a full catalog title, so it opens a real
// title page and can be tracked from there.
export type CreditedTitle = Title & {
  character?: string;
  episodeCount?: number;
};

export type CatalogStatus = {
  tmdbConfigured: boolean;
  titles: number;
  episodes: number;
  lastUpdatedAt: string | null;
};

export async function getCatalogStatus(): Promise<CatalogStatus | null> {
  try {
    return await api<CatalogStatus>("/v1/catalog/status");
  } catch {
    return null;
  }
}

export async function getSettings(): Promise<Settings> {
  return api<Settings>("/v1/me/settings");
}

export async function searchTitles(query: string): Promise<Title[]> {
  const res = await api<{ results: Title[] }>(`/v1/titles/search?q=${encodeURIComponent(query)}`);
  return res.results ?? [];
}

export async function searchActors(query: string): Promise<Person[]> {
  const res = await api<{ items: Person[] }>(`/v1/people/search?q=${encodeURIComponent(query)}`);
  return res.items ?? [];
}

export async function getTitleDetail(id: string, region = "US", episodeSummary = false): Promise<TitleDetail | null> {
  try {
    return await api<TitleDetail>(`/v1/titles/${id}?region=${encodeURIComponent(region)}${episodeSummary ? "&episodeSummary=true" : ""}`);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 404) {
      throw e;
    }
    return null;
  }
}

// How long public catalog responses are reused. Skipping the auth cookie is what
// makes them safe to share between readers.
const PUBLIC_REVALIDATE = 3600;

// Only a real 404 is "not found". Treating an API blip the same would cache a 404
// for an hour; throwing lets the last good page keep being served.
export async function getPublicTitleDetail(id: string, region = "US"): Promise<TitleDetail | null> {
  try {
    return await api<TitleDetail>(`/v1/titles/${encodeURIComponent(id)}?region=${encodeURIComponent(region)}`, {
      auth: false,
      revalidate: PUBLIC_REVALIDATE
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export type CountryProviders = {
  region: string;
  link?: string;
  providers: WatchProvider[];
};
export type TitleWatchProviders = {
  regions: CountryProviders[];
  attribution: string;
};

export function normalizeWatchProviders(value: unknown): TitleWatchProviders {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const regions = (Array.isArray(raw.regions) ? raw.regions : []).flatMap((entry): CountryProviders[] => {
    if (!entry || typeof entry !== "object" || typeof entry.region !== "string" || !entry.region) return [];
    const providers = Array.isArray(entry.providers) ? (entry.providers as WatchProvider[]) : [];
    if (providers.length === 0) return [];
    return [{ region: entry.region.toUpperCase(), link: typeof entry.link === "string" ? entry.link : undefined, providers }];
  });
  return { regions, attribution: typeof raw.attribution === "string" && raw.attribution ? raw.attribution : "Powered by JustWatch" };
}

// Public on purpose: the same data serves signed-in and logged-out title pages.
// A missing title is a 404, anything else throws so the page can show an error.
export async function getTitleWatchProviders(id: string): Promise<TitleWatchProviders | null> {
  try {
    const res = await api<unknown>(`/v1/titles/${encodeURIComponent(id)}/watch-providers`, {
      auth: false,
      revalidate: PUBLIC_REVALIDATE
    });
    return normalizeWatchProviders(res);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getPublicTitleCast(id: string): Promise<TitleCast> {
  try {
    return await api<TitleCast>(`/v1/titles/${encodeURIComponent(id)}/cast`, { auth: false, revalidate: PUBLIC_REVALIDATE });
  } catch {
    return { items: [], status: "pending" };
  }
}

export async function getRelatedTitles(id: string): Promise<Title[]> {
  try {
    const res = await api<{ items: Title[] }>(`/v1/titles/${encodeURIComponent(id)}/related`, { auth: false, revalidate: PUBLIC_REVALIDATE });
    return res.items ?? [];
  } catch {
    return [];
  }
}

export async function getEpisodeDetail(titleId: string, episodeId: string): Promise<EpisodeDetail | null> {
  try {
    return await api<EpisodeDetail>(
      `/v1/titles/${encodeURIComponent(titleId)}/episodes/${encodeURIComponent(episodeId)}`,
      { auth: false }
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getPerson(id: string): Promise<Person | null> {
  try {
    return await api<Person>(`/v1/people/${encodeURIComponent(id)}`, { auth: false, revalidate: PUBLIC_REVALIDATE });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// Someone the user hearted on their page. Name and photo are copied at that
// moment, so rails of favourites need no lookups.
export type FavoritePerson = { id: string; name: string; profileUrl?: string };

// An untracked title one of your favourite people is in, credited to whoever
// has the biggest part.
export type FavoritePeopleTitle = Title & { with: { id: string; name: string; profileUrl?: string } };

export async function getFavoritePeople(): Promise<FavoritePerson[]> {
  const res = await api<{ items: FavoritePerson[] }>("/v1/me/people");
  return res.items ?? [];
}

export async function getFavoritePeopleTitles(): Promise<FavoritePeopleTitle[]> {
  const res = await api<{ items: FavoritePeopleTitle[] }>("/v1/me/people/titles");
  return res.items ?? [];
}

export async function getPersonCredits(id: string): Promise<CreditedTitle[]> {
  try {
    const res = await api<{ items: CreditedTitle[] }>(
      `/v1/people/${encodeURIComponent(id)}/credits`,
      { auth: false, revalidate: PUBLIC_REVALIDATE }
    );
    return res.items ?? [];
  } catch {
    return [];
  }
}

export type ImportRecord = {
  id: string;
  status: "processing" | "completed" | "failed";
  totalTitles: number;
  matchedTitles: number;
  unmatchedTitles: number;
  watchedEpisodes: number;
  importedLists: number;
  importedListItems: number;
  unmatchedListItems: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
};

export async function getImport(id: string): Promise<ImportRecord | null> {
  try {
    return await api<ImportRecord>(`/v1/me/import/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getLatestImport(): Promise<ImportRecord | null> {
  try {
    return await api<ImportRecord>("/v1/me/import/latest");
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getMyTitle(id: string): Promise<MyTitle> {
  try {
    return await api<MyTitle>(`/v1/me/titles/${id}`);
  } catch {
    return { tracked: false, watched: [] };
  }
}

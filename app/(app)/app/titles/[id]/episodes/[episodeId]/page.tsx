import { DetailPage } from "@/components/ui/detail-page";

import { EpisodeDetail } from "@/components/episodes/episode-detail";
import { ReopenInDrawer } from "@/components/ui/reopen-in-drawer";
import { drawerBackdrop } from "@/lib/detail-return";

export default async function EpisodePage({
  params,
  searchParams
}: {
  params: Promise<{ id: string; episodeId: string }>;
  searchParams: Promise<{ returnTo?: string; fromTitle?: string }>;
}) {
  const { id: titleId, episodeId } = await params;
  const { returnTo, fromTitle } = await searchParams;
  const listHref = drawerBackdrop(returnTo);
  if (listHref) {
    const parentHref = fromTitle === "1" ? `/app/titles/${titleId}?returnTo=${encodeURIComponent(listHref)}` : undefined;
    return <ReopenInDrawer listHref={listHref} parentHref={parentHref} />;
  }
  const showHref = `/app/titles/${titleId}${returnTo?.startsWith("/app/") ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`;
  return (
    <DetailPage backHref={showHref}>
      <EpisodeDetail titleId={titleId} episodeId={episodeId} mode="app" returnTo={returnTo} />
    </DetailPage>
  );
}

import { DetailPage } from "@/components/ui/detail-page";

import { PersonDetail } from "@/components/people/person-detail";
import { ReopenInDrawer } from "@/components/ui/reopen-in-drawer";
import { drawerBackdrop } from "@/lib/detail-return";

export default async function PersonPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ character?: string; titleId?: string; returnTo?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const listHref = drawerBackdrop(query.returnTo);
  if (listHref) {
    const parentHref = query.titleId ? `/app/titles/${encodeURIComponent(query.titleId)}?returnTo=${encodeURIComponent(listHref)}` : undefined;
    return <ReopenInDrawer listHref={listHref} parentHref={parentHref} />;
  }
  const backHref = query.returnTo?.startsWith("/app/") ? query.returnTo : "/app/explore";

  return (
    <DetailPage backHref={backHref}>
      <PersonDetail id={id} mode="app" character={query.character} titleId={query.titleId} returnTo={backHref} />
    </DetailPage>
  );
}

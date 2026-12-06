import { DetailPage } from "@/components/ui/detail-page";
import { TitleDetail } from "@/components/titles/title-detail";
import { ReopenInDrawer } from "@/components/ui/reopen-in-drawer";
import { drawerBackdrop } from "@/lib/detail-return";

export default async function TitleDetailsPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { id } = await params;
  const { returnTo } = await searchParams;
  const listHref = drawerBackdrop(returnTo);
  if (listHref) return <ReopenInDrawer listHref={listHref} />;
  const backHref = returnTo?.startsWith("/app/") ? returnTo : "/app/shows";

  return (
    <DetailPage backHref={backHref}>
      <TitleDetail id={id} />
    </DetailPage>
  );
}

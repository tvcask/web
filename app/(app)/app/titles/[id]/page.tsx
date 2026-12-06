import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import Link from "next/link";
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
    // Edge to edge on phones, like the app's title screen. A card on wider screens.
    <div className="relative -mx-5 -mt-8 sm:mx-auto sm:mt-0 sm:max-w-[720px]">
      <Link
        href={backHref}
        aria-label="Back"
        className="cask-focus absolute left-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 active:scale-[0.94] sm:left-5 sm:top-5"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
      </Link>
      <div className="overflow-clip bg-[#0a0a0c] sm:rounded-[22px] sm:border sm:border-white/[0.08]">
        <TitleDetail id={id} />
      </div>
    </div>
  );
}

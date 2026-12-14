import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteListAction, publishListAction, removeListItemAction, updateListAction } from "@/app/actions";
import { ShareButton } from "@/components/public-page/share-button";
import { CopyListButton } from "@/components/lists/copy-list-button";
import { Poster } from "@/components/titles/poster";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getList, getSettings, type UserListDetail } from "@/lib/data";
import { publicListPath, publicUrl } from "@/lib/public-page-paths";
import { getCurrentUser } from "@/lib/auth/session";
import { formatListAsText } from "@/lib/list-text";

export default async function ListPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; returnTo?: string }>;
}) {
  const [{ id }, { saved, returnTo }, viewer, settings] = await Promise.all([params, searchParams, getCurrentUser(), getSettings()]);
  const list = await getList(id);
  if (!list) notFound();

  // The same route serves your own lists and the public ones on someone else's
  // profile. Everything that mutates belongs to the owner only.
  if (list.userId !== viewer?.id) {
    return <PublicListView list={list} returnTo={returnTo} />;
  }

  // Only true once a stranger could actually open it, so copied text never carries
  // a link that 404s.
  const linkIsLive = list.isPublic && settings.publicPage && !settings.privateProfile && Boolean(viewer?.username);

  return (
    <div className="mx-auto max-w-[980px] space-y-6">
      <Link href="/app/profile" className="inline-flex items-center gap-1.5 text-xs font-bold text-white/50 hover:text-white">
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" /> Profile
      </Link>

      <section className="surface rounded-[16px] p-5">
        <div className="flex flex-col gap-5 lg:flex-row">
          <form action={updateListAction} className="min-w-0 flex-1">
            <input type="hidden" name="listId" value={list.id} />
            <label className="block">
              <span className="eyebrow">Name</span>
              <Input name="name" required maxLength={120} defaultValue={list.name} className="mt-2 rounded-[10px]" />
            </label>
            <label className="mt-4 block">
              <span className="eyebrow">Description</span>
              <textarea
                name="description"
                maxLength={500}
                rows={4}
                defaultValue={list.description ?? ""}
                placeholder="Optional"
                className="cask-focus mt-2 w-full resize-none rounded-[10px] border border-[#241f19] bg-[#16130f] px-4 py-3 text-sm text-[#F3EDE4] outline-none transition placeholder:text-[#6f665c] focus:border-[#E0A960]"
              />
            </label>
            <label className="mt-4 flex items-center gap-3 text-sm font-semibold text-white/70">
              <input name="isPublic" type="checkbox" defaultChecked={list.isPublic} className="size-4 accent-[#E0A960]" />
              Public list
            </label>
            {saved ? <p className="mt-4 text-sm font-semibold text-[#A7D28D]">Saved.</p> : null}
            <div className="mt-5">
              <SubmitButton pendingLabel="Saving..." className="accent-fill h-10 rounded-full px-5 text-sm font-bold">
                Save changes
              </SubmitButton>
            </div>
          </form>

          <div className="lg:w-[240px]">
            <p className="eyebrow">Titles</p>
            <p className="display mt-2 text-3xl text-white">{list.items.length.toLocaleString()}</p>
            {list.importedFrom ? <p className="mt-2 text-sm font-semibold text-white/40">Imported from TV Time</p> : null}
            {list.items.length > 0 && viewer?.username ? (
              <div className="mt-5">
                <ShareButton
                  path={publicListPath(list.id)}
                  title={list.name}
                  blocker={settings.privateProfile ? {
                    title: "Your profile is private",
                    message: "A private profile stays hidden from everyone, including its public lists. Turn it off in settings to share this.",
                    href: "/app/settings",
                    hrefLabel: "Privacy settings"
                  } : !list.isPublic || !settings.publicPage ? {
                    title: "Share this list?",
                    message: `${list.isPublic ? "This turns on your public page." : "This makes the list public and turns on your public page."} Anyone with the link will see this list, plus your name, bio, links, favorites and other public lists. Never your history or stats.`,
                    confirmLabel: "Make public and share",
                    confirm: publishListAction.bind(null, list.id, list.isPublic)
                  } : undefined}
                  className="accent-fill cask-focus inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold"
                />
              </div>
            ) : null}
            {/* Never asks to publish anything: this is the private way to share. */}
            {list.items.length > 0 ? (
              <div className={viewer?.username ? "mt-2" : "mt-5"}>
                <CopyListButton text={formatListAsText(list, linkIsLive ? publicUrl(publicListPath(list.id)) : undefined)} />
              </div>
            ) : null}
            <form action={deleteListAction} className="mt-6">
              <input type="hidden" name="listId" value={list.id} />
              <ConfirmButton
                message="Delete this list? Titles and watch history stay in your library."
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#ef6d5a]/40 px-4 text-sm font-bold text-[#ef6d5a] transition hover:bg-[#ef6d5a]/10"
              >
                <HugeiconsIcon icon={Delete02Icon} className="size-4" /> Delete list
              </ConfirmButton>
            </form>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="display text-lg text-white">Titles</h2>
          <span className="text-xs font-bold text-white/40">Ordered from TV Time</span>
        </div>
        {list.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {list.items.map((item) => (
              <div key={item.id} className="group">
                <Link href={`/app/titles/${item.title.id}?returnTo=/app/lists/${list.id}`} className="block overflow-hidden rounded-[14px] lift">
                  <Poster src={item.title.posterUrl} title={item.title.title} className="rounded-[14px]" />
                </Link>
                <div className="mt-2 flex items-start gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm font-bold text-white">{item.title.title}</p>
                  <form action={removeListItemAction}>
                    <input type="hidden" name="listId" value={list.id} />
                    <input type="hidden" name="titleId" value={item.titleId} />
                    <ConfirmButton
                      message="Remove this title from the list?"
                      className="grid size-7 place-items-center rounded-full text-white/35 transition hover:bg-white/5 hover:text-white"
                      aria-label={`Remove ${item.title.title}`}
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="surface rounded-[14px] p-6">
            <p className="text-sm text-white/55">This list is empty.</p>
          </div>
        )}
      </section>
    </div>
  );
}

// Someone else's public list: the titles, and nothing that changes them.
function PublicListView({ list, returnTo }: { list: UserListDetail; returnTo?: string }) {
  // Only follow a return target that stays inside the app.
  const back = returnTo?.startsWith("/app/") ? returnTo : null;

  return (
    <div className="mx-auto max-w-[980px] space-y-6">
      {back ? (
        <Link href={back} className="inline-flex items-center gap-1.5 text-xs font-bold text-white/50 hover:text-white">
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" /> Back
        </Link>
      ) : null}

      <section className="surface flex flex-col items-start justify-between gap-4 rounded-[16px] p-5 sm:flex-row">
        <div>
          <h1 className="display text-2xl text-white">{list.name}</h1>
          {list.description ? <p className="mt-2 max-w-2xl text-white/60">{list.description}</p> : null}
          <p className="mt-3 text-sm font-semibold text-white/40">{list.items.length.toLocaleString()} titles</p>
        </div>
        {list.items.length > 0 ? <CopyListButton text={formatListAsText(list)} /> : null}
      </section>

      {list.items.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {list.items.map((item) => (
            <div key={item.id}>
              <Link
                href={`/app/titles/${item.title.id}?returnTo=/app/lists/${list.id}`}
                className="lift block overflow-hidden rounded-[14px]"
              >
                <Poster src={item.title.posterUrl} title={item.title.title} className="rounded-[14px]" />
              </Link>
              <p className="mt-2 truncate text-sm font-bold text-white">{item.title.title}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="surface rounded-[14px] p-6">
          <p className="text-sm text-white/55">This list is empty.</p>
        </div>
      )}
    </div>
  );
}

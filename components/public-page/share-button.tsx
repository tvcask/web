"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Link01Icon, Share01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { toast } from "@/lib/toast";

/**
 * Why the link wouldn't work yet. Sharing is never allowed to hand out a dead link,
 * so these get a prompt first: either fix it from here, or go where it can be fixed.
 */
export type ShareBlocker =
  | { title: string; message: string; confirmLabel: string; confirm: () => Promise<void> }
  | { title: string; message: string; href: string; hrefLabel: string };

// Resolves true once the link is on the clipboard, so the button can say so itself.
// The toaster only lives in the app shell, and the public page has none.
async function shareLink(path: string, title: string): Promise<boolean> {
  const url = `${window.location.origin}${path}`;
  // The share sheet is for phones. On desktop it's an odd detour from just copying.
  if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ title, url });
    } catch {
      // Closing the sheet rejects too, and isn't an error worth mentioning.
    }
    return false;
  }
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    toast("Couldn't copy the link. Try again.");
    return false;
  }
}

export function ShareButton({
  path,
  title,
  blocker,
  className,
  iconOnly = false
}: {
  path: string;
  title: string;
  blocker?: ShareBlocker;
  className: string;
  iconOnly?: boolean;
}) {
  const [promptOpen, setPromptOpen] = useState(false);
  const [saving, startSaving] = useTransition();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  const iconSize = iconOnly ? "size-[18px]" : "size-4";
  const share = async () => {
    if (await shareLink(path, title)) setCopied(true);
  };
  // Icon-only buttons name what a click will do. The server can't tell a phone
  // from a desktop, so this settles after hydration.
  const [iconLabel, setIconLabel] = useState("Share");
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) setIconLabel("Copy link");
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => (blocker ? setPromptOpen(true) : share())}
        className={className}
        aria-label={iconOnly ? (copied ? "Copied" : iconLabel) : undefined}
        title={iconOnly ? (copied ? "Copied" : iconLabel) : undefined}
      >
        {/* Drawn for what it does: phones get the share sheet, desktops a copied link.
            In CSS rather than state so the server and client render the same thing. */}
        {copied ? (
          <HugeiconsIcon icon={Tick02Icon} className={iconSize} />
        ) : (
          <>
            <HugeiconsIcon icon={Link01Icon} className={`${iconSize} pointer-coarse:hidden`} />
            <HugeiconsIcon icon={Share01Icon} className={`${iconSize} hidden pointer-coarse:block`} />
          </>
        )}
        {iconOnly ? null : copied ? (
          <span>Copied</span>
        ) : (
          <>
            <span className="pointer-coarse:hidden">Copy link</span>
            <span className="hidden pointer-coarse:inline">Share</span>
          </>
        )}
      </button>
      {/* Screen readers hear the copy too: the label change alone isn't announced. */}
      <span aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>

      {blocker ? (
        <Drawer open={promptOpen} onOpenChange={setPromptOpen}>
          <DrawerContent className="mx-auto max-w-lg p-6 pb-8 text-white">
            <DrawerTitle className="text-lg font-bold">{blocker.title}</DrawerTitle>
            <DrawerDescription className="mt-2 text-sm text-white/60">{blocker.message}</DrawerDescription>
            <div className="mt-5 flex flex-col gap-2">
              {"href" in blocker ? (
                <Link href={blocker.href} className="accent-fill rounded-full px-4 py-3 text-center font-bold">
                  {blocker.hrefLabel}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    startSaving(async () => {
                      try {
                        await blocker.confirm();
                      } catch {
                        toast("Couldn't turn that on. Try again.");
                        return;
                      }
                      setPromptOpen(false);
                      await share();
                    })
                  }
                  className="accent-fill rounded-full px-4 py-3 font-bold disabled:opacity-60"
                >
                  {saving ? "Turning on…" : blocker.confirmLabel}
                </button>
              )}
              <DrawerClose className="px-4 py-2 text-white/60">Cancel</DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      ) : null}
    </>
  );
}

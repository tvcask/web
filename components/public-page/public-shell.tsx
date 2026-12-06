import Link from "next/link";

import { AppStoreBadge } from "@/components/marketing/app-store-badge";
import { Logo } from "@/components/marketing/logo";
import { TmdbAttribution } from "@/components/tmdb-attribution";

// Not the marketing header and footer. Someone opened this because a friend sent
// it, so the page belongs to the friend. tvcask is a small mark at the top and
// one invitation at the end, after the content.
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[760px] flex-col px-5">
      <header className="flex items-center justify-between py-5">
        <Link href="/" aria-label="tvcask home" className="cask-focus rounded-md opacity-90 transition hover:opacity-100">
          <Logo />
        </Link>
        <Link
          href="/signup"
          className="cask-focus rounded-full bg-white/[0.07] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-white/[0.12] active:scale-[0.97]"
        >
          Join tvcask
        </Link>
      </header>

      <main className="flex-1 pt-2 sm:pt-6">{children}</main>

      <section className="surface relative mt-16 overflow-hidden rounded-[24px] p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(80% 120% at 100% 0%, rgba(211,158,94,0.16), transparent 60%)" }}
        />
        <p className="eyebrow" style={{ color: "var(--accent-text)" }}>
          tvcask
        </p>
        <h2 className="display mt-2 text-[24px] leading-tight text-white sm:text-[28px]">Keep track of what you watch.</h2>
        <p className="mt-2 max-w-[440px] text-[15px] leading-6 text-white/60">
          Every episode and film, what airs next, and lists like these. On iPhone and the web, one account.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <AppStoreBadge />
          <Link
            href="/signup"
            className="cask-focus accent-fill inline-flex h-12 items-center rounded-full px-5 text-[15px] font-bold transition hover:brightness-110 active:scale-[0.97]"
          >
            Start on the web
          </Link>
        </div>
      </section>

      <TmdbAttribution className="mt-10 border-t border-white/[0.06] pt-5" />
      <footer className="flex items-center justify-between gap-4 py-5 text-xs text-white/35">
        <span>Made with tvcask</span>
        <Link href="/support" rel="nofollow" className="transition hover:text-white">
          Report this page
        </Link>
      </footer>
    </div>
  );
}

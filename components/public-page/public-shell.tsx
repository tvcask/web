import Link from "next/link";

import { Logo } from "@/components/marketing/logo";

// The page belongs to the person who shared it. tvcask signs it once, quietly,
// at the bottom: no header, no pitch. TMDB stays credited because their terms
// require it wherever their data shows. The full notice is on the homepage.
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[760px] flex-col px-5 pt-8 sm:pt-14">
      <main className="flex-1">{children}</main>

      <footer className="mt-20 flex flex-col items-center gap-2.5 pb-10">
        <Link
          href="/"
          aria-label="Made with tvcask"
          className="cask-focus origin-center scale-[0.8] rounded-md opacity-45 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
        >
          <Logo />
        </Link>
        <p className="text-[11px] text-white/25">
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            title="This product uses the TMDB API but is not endorsed or certified by TMDB."
            className="transition hover:text-white/55"
          >
            Data from TMDB
          </a>
          <span aria-hidden className="mx-2">·</span>
          <Link href="/support" rel="nofollow" className="transition hover:text-white/55">
            Report
          </Link>
        </p>
      </footer>
    </div>
  );
}

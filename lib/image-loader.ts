// Next's image optimizer stays off (Vercel quota), but TMDB serves every
// image at fixed widths itself. next/image builds the srcset from `sizes`, the
// browser picks a width, and this maps it to the smallest TMDB width that
// covers it. A 148px rail poster no longer downloads the w500 file, and a
// phone card no longer downloads a w1280 backdrop.
const TMDB = /^https:\/\/image\.tmdb\.org\/t\/p\/(?:w\d+|original)\//;
const WIDTHS = [92, 154, 185, 300, 342, 500, 780, 1280];

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  if (TMDB.test(src)) {
    const size = WIDTHS.find((w) => w >= width) ?? 1280;
    return src.replace(TMDB, `https://image.tmdb.org/t/p/w${size}/`);
  }
  // Local and other remote images are already sized. The width is only there
  // so next/image sees a loader that accounts for it.
  return src.includes("?") ? src : `${src}?w=${width}`;
}

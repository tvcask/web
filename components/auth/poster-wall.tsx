import Image from "next/image";

// The same nine posters as the app's welcome screen, bundled so the wall is
// never empty and never waits on TMDB.
const POSTERS = Array.from({ length: 9 }, (_, i) => `/welcome/${i}.jpg`);
// Twice over, so the tilted grid still covers a tall desktop column. The
// second run is reversed so a poster's repeat lands far from it.
const TILES = [...POSTERS, ...[...POSTERS].reverse()];

/** The app's welcome collage: a tilted poster grid. Decorative. */
export function PosterWall() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {/* No bottom edge: the grid takes its own height, so short phone headers crop it instead of squeezing the rows. */}
      <div className="absolute -left-[12%] -right-[12%] -top-[12%] grid -rotate-[8deg] grid-cols-5 gap-2 sm:grid-cols-6 sm:gap-2.5 lg:grid-cols-4">
        {TILES.map((src, i) => (
          <div key={i} className="relative aspect-[2/3] overflow-hidden rounded-[10px] bg-white/[0.04] lg:rounded-[12px]">
            <Image src={src} alt="" fill sizes="(min-width: 1024px) 15vw, 26vw" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

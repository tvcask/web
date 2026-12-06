import Link from "next/link";
import { PosterWall } from "@/components/auth/poster-wall";
import { Logo } from "@/components/marketing/logo";

// Same first impression as the app's welcome screen: the poster wall, then
// the form. Phones stack them. Desktop splits the screen.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative h-[230px] overflow-hidden sm:h-[300px] lg:sticky lg:top-0 lg:h-dvh">
        <PosterWall />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#08080a]/55 to-[#08080a] lg:bg-gradient-to-r lg:from-black/20 lg:via-[#08080a]/45 lg:to-[#08080a]" />
        <div className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-gradient-to-t from-[#08080a] to-transparent lg:block" />
        <Link href="/" aria-label="tvcask home" className="cask-focus absolute left-5 top-5 z-10 rounded-md sm:left-8 sm:top-7">
          <Logo />
        </Link>
        <div className="absolute inset-x-0 bottom-0 hidden p-12 lg:block xl:p-16">
          <p className="display max-w-[440px] text-4xl leading-[1.1] text-white">Every show and film you love, tracked.</p>
          <p className="mt-3 max-w-[400px] text-body leading-7 text-white/60">
            Follow what you watch, never miss a premiere, and see what friends are into.
          </p>
        </div>
      </aside>

      <main className="relative z-10 -mt-16 flex justify-center px-5 pb-16 sm:-mt-24 lg:mt-0 lg:items-center lg:px-12 lg:py-16">
        {children}
      </main>
    </div>
  );
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org" }],
    // TMDB already serves sized, cacheable artwork (w92 to w1280). Loading it
    // directly keeps availability and cost off the Vercel image optimizer
    // quota. The loader picks which TMDB width to load.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // srcset steps are TMDB's own widths, so the width the browser picks is
    // the file it gets. Next's defaults (640, 750, 828...) rounded a 444px
    // need up to 640, which the loader then had to serve as w780.
    imageSizes: [92, 154, 185, 300, 342, 500],
    deviceSizes: [780, 1280]
  },
  // Public pages live at /@handle, the way the handle is shown. A folder can't
  // start with @ in the app router (that's a parallel route slot), so the page
  // stays at /u/[handle] and is served from /@handle. Links already shared as
  // /u/handle redirect: redirects run on the incoming URL only, so the rewrite
  // below never loops back through them.
  async redirects() {
    return [{ source: "/u/:handle", destination: "/@:handle", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/@:handle", destination: "/u/:handle" }];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb"
    }
  }
};

export default nextConfig;

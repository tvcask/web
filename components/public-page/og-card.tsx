import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { site } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

// The brand face, so a shared card looks like tvcask rather than Satori's default.
async function fonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [extrabold, semibold] = await Promise.all([
    readFile(join(dir, "Gabarito_800ExtraBold.ttf")),
    readFile(join(dir, "Gabarito_600SemiBold.ttf"))
  ]);
  return [
    { name: "Gabarito", data: extrabold, weight: 800 as const, style: "normal" as const },
    { name: "Gabarito", data: semibold, weight: 600 as const, style: "normal" as const }
  ];
}

async function loadPoster(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "image/jpeg";
    // Satori can't draw webp or avif, and one undrawable poster would fail the card.
    if (!/jpe?g|png/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

/** The preview a chat app shows for a shared link: who it's from, and a row of posters. */
export async function ogCard({ heading, subheading, posters }: { heading: string; subheading: string; posters: string[] }) {
  const images = (await Promise.all(posters.slice(0, 5).map(loadPoster))).filter((src): src is string => src !== null);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#0a0a0c", color: "#fff", fontFamily: "Gabarito", fontWeight: 600 }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.1 }}>{heading.slice(0, 48)}</div>
        <div style={{ marginTop: 12, fontSize: 28, color: "rgba(255,255,255,0.55)" }}>{subheading}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 16 }}>
          {images.map((src, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={index} src={src} alt="" width={160} height={240} style={{ borderRadius: 14, objectFit: "cover" }} />
          ))}
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#C69C6D" }}>{site.displayName}</div>
      </div>
    </div>,
    { ...ogSize, fonts: await fonts() }
  );
}

/**
 * A profile's preview, built around the person. The iOS share sheet shows a
 * square crop of the middle of this image, so the avatar, name and handle sit
 * in that middle square. The posters frame it and only show in wide previews.
 */
export async function ogProfileCard({
  name,
  username,
  avatarUrl,
  posters
}: {
  name: string;
  username: string;
  avatarUrl?: string;
  posters: string[];
}) {
  const [avatar, ...images] = await Promise.all([
    avatarUrl ? loadPoster(avatarUrl) : Promise.resolve(null),
    ...posters.slice(0, 8).map(loadPoster)
  ]);
  const shown = images.filter((src): src is string => src !== null);
  // Half the posters on each side of the person.
  const left = shown.slice(0, Math.ceil(shown.length / 2));
  const right = shown.slice(Math.ceil(shown.length / 2));
  // The middle square is 630px wide, so a long name steps down a size to fit it.
  const nameSize = name.length > 18 ? 44 : 58;

  const side = (srcs: string[], align: "flex-start" | "flex-end") => (
    <div style={{ display: "flex", gap: 14, width: 285, justifyContent: align, opacity: 0.4 }}>
      {srcs.slice(0, 4).map((src, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={index} src={src} alt="" width={130} height={195} style={{ borderRadius: 12, objectFit: "cover" }} />
      ))}
    </div>
  );

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0a0a0c", color: "#fff", overflow: "hidden", fontFamily: "Gabarito", fontWeight: 600 }}>
      {side(left, "flex-end")}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 630, textAlign: "center" }}>
        <div style={{ display: "flex", width: 196, height: 196, borderRadius: 98, padding: 6, background: "#C69C6D" }}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" width={184} height={184} style={{ borderRadius: 92, objectFit: "cover" }} />
          ) : (
            <div style={{ display: "flex", width: 184, height: 184, borderRadius: 92, alignItems: "center", justifyContent: "center", background: "#1a1714", fontSize: 84, fontWeight: 800, color: "#C69C6D" }}>
              {(name || username).slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div style={{ marginTop: 28, fontSize: nameSize, fontWeight: 800, lineHeight: 1.1, maxWidth: 560 }}>{name.slice(0, 32)}</div>
        <div style={{ marginTop: 10, fontSize: 28, color: "rgba(255,255,255,0.55)" }}>{`@${username}`}</div>
        <div style={{ marginTop: 26, fontSize: 24, fontWeight: 800, color: "#C69C6D" }}>{site.displayName}</div>
      </div>
      {side(right, "flex-start")}
    </div>,
    { ...ogSize, fonts: await fonts() }
  );
}

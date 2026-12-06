import { describe, expect, it } from "vitest";
import imageLoader from "./image-loader";

const poster = "https://image.tmdb.org/t/p/w500/abc.jpg";

describe("imageLoader", () => {
  it("picks the smallest TMDB width that covers the request", () => {
    expect(imageLoader({ src: poster, width: 140 })).toBe("https://image.tmdb.org/t/p/w154/abc.jpg");
    expect(imageLoader({ src: poster, width: 342 })).toBe("https://image.tmdb.org/t/p/w342/abc.jpg");
    expect(imageLoader({ src: poster, width: 640 })).toBe("https://image.tmdb.org/t/p/w780/abc.jpg");
  });
  it("caps at w1280", () => {
    expect(imageLoader({ src: "https://image.tmdb.org/t/p/original/x.jpg", width: 3840 })).toBe(
      "https://image.tmdb.org/t/p/w1280/x.jpg"
    );
  });
  it("leaves other images alone", () => {
    expect(imageLoader({ src: "/screens/ios-shows.jpg", width: 384 })).toBe("/screens/ios-shows.jpg?w=384");
  });
});

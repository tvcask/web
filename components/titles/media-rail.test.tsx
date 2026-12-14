import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MediaRail } from "@/components/titles/media-rail";
import type { Title } from "@/lib/services/types";

vi.mock("@/components/titles/add-to-library-button", () => ({ AddToLibraryButton: () => null }));

const items = [
  { id: "tmdb-tv-1", title: "Happy Anding", posterUrl: "" },
  { id: "tmdb-tv-2", title: "Gill", posterUrl: "" }
] as unknown as Title[];

describe("MediaRail", () => {
  it("shows who each title is with, face and name, inside the same link", () => {
    const { container } = render(
      <MediaRail
        title="With people you love"
        items={items}
        returnTo="/app/explore"
        personById={{
          "tmdb-tv-1": { name: "Kang Hoon", profileUrl: "https://image.tmdb.org/t/p/w185/kang.jpg" },
          "tmdb-tv-2": { name: "Jung Hae-in" }
        }}
      />
    );
    const link = screen.getByRole("link", { name: "Happy Anding, with Kang Hoon" });
    expect(link.textContent).toContain("Kang Hoon");
    expect(link.querySelector("img")?.getAttribute("src")).toBe("https://image.tmdb.org/t/p/w92/kang.jpg");
    // No photo: their initial, the way friends without one look.
    const other = screen.getByRole("link", { name: "Gill, with Jung Hae-in" });
    expect(other.textContent).toContain("J");
    expect(container.querySelectorAll("img[src$='kang.jpg']").length).toBe(1);
  });

  it("renders no person line when none is given", () => {
    render(<MediaRail title="Trending" items={items} />);
    expect(screen.queryByText("Kang Hoon")).toBeNull();
  });
});

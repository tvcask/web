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
  it("says who each title is with, inside the same link", () => {
    render(
      <MediaRail
        title="With people you love"
        items={items}
        returnTo="/app/explore"
        captionById={{ "tmdb-tv-1": "with Kang Hoon", "tmdb-tv-2": "with Jung Hae-in" }}
      />
    );
    const link = screen.getByRole("link", { name: "Happy Anding, with Kang Hoon" });
    expect(link.textContent).toContain("with Kang Hoon");
    expect(screen.getByText("with Jung Hae-in")).toBeTruthy();
  });

  it("renders no caption when none is given", () => {
    render(<MediaRail title="Trending" items={items} />);
    expect(screen.queryByText(/^with /)).toBeNull();
  });
});

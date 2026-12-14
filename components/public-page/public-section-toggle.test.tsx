import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PublicSectionToggle } from "@/components/public-page/public-section-toggle";
import { toast } from "@/lib/toast";

vi.mock("@/lib/toast", () => ({ toast: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(toast).mockClear();
});

describe("PublicSectionToggle", () => {
  it("hides only its own section and says so", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<PublicSectionToggle section="publicFavoriteMovies" label="Favorite movies" initial />);

    const eye = screen.getByRole("button", { name: /on your public page/ });
    expect(eye.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(eye);

    await waitFor(() => expect(toast).toHaveBeenCalledWith("Favorite movies hidden from your public page"));
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/me/settings", expect.objectContaining({ method: "PATCH" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ publicFavoriteMovies: false });
    expect(eye.getAttribute("aria-pressed")).toBe("false");
  });

  it("puts the eye back when the save fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 500 })));
    render(<PublicSectionToggle section="publicFavoritePeople" label="Favorite people" initial />);

    const eye = screen.getByRole("button");
    fireEvent.click(eye);

    await waitFor(() => expect(toast).toHaveBeenCalledWith("Couldn't save your change. Try again."));
    expect(eye.getAttribute("aria-pressed")).toBe("true");
  });
});

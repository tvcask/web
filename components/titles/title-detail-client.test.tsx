import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PersonDetail } from "@/components/people/person-detail";
import { getFavoritePeople, getPerson, getPersonCredits } from "@/lib/data";

vi.mock("@/lib/data", () => ({
  getFavoritePeople: vi.fn(),
  getPerson: vi.fn(),
  getPersonCredits: vi.fn()
}));

const person = { id: "42", name: "Actor Name", biography: "A real biography." };
const credit = {
  id: "t1",
  title: "Another Show",
  type: "tv" as const,
  category: "tv_show" as const,
  genres: [],
  character: "Someone Else"
};

describe("PersonDetail", () => {
  beforeEach(() => {
    vi.mocked(getPerson).mockResolvedValue(person);
    vi.mocked(getPersonCredits).mockResolvedValue([credit]);
    vi.mocked(getFavoritePeople).mockResolvedValue([]);
  });

  it("shows the heart in the app, pressed when they're already a favourite", async () => {
    vi.mocked(getFavoritePeople).mockResolvedValue([{ id: "42", name: "Actor Name" }]);
    render(await PersonDetail({ id: "42", mode: "app" }));

    expect(screen.getByRole("button", { name: "Remove Actor Name from favorites" })).toHaveAttribute("aria-pressed", "true");
  });

  it("hides the heart on the public page and when favourites can't load", async () => {
    const { unmount } = render(await PersonDetail({ id: "42", mode: "public" }));
    expect(screen.queryByRole("button", { name: /favorites/ })).not.toBeInTheDocument();
    unmount();

    vi.mocked(getFavoritePeople).mockRejectedValue(new Error("down"));
    render(await PersonDetail({ id: "42", mode: "app" }));
    expect(screen.getByRole("heading", { name: "Actor Name" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /favorites/ })).not.toBeInTheDocument();
  });

  it("renders biography and URL-backed app filmography links", async () => {
    render(await PersonDetail({ id: "42", mode: "app", returnTo: "/app/explore" }));

    expect(screen.getByRole("heading", { name: "Actor Name" })).toBeInTheDocument();
    expect(screen.getByText("A real biography.")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Another Show/ })[0]).toHaveAttribute(
      "href",
      "/app/titles/t1?fromDetail=1&returnTo=%2Fapp%2Fexplore"
    );
  });

  it("separates series from movies", async () => {
    vi.mocked(getPersonCredits).mockResolvedValue([credit, { ...credit, id: "m1", title: "A Film", type: "movie" as const }]);
    render(await PersonDetail({ id: "42", mode: "public" }));

    expect(screen.getByRole("heading", { name: "Series" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Movies" })).toBeInTheDocument();
  });

  it("uses public title links on shareable actor pages", async () => {
    render(await PersonDetail({ id: "42", mode: "public" }));

    expect(screen.getAllByRole("link", { name: /Another Show/ })[0]).toHaveAttribute("href", "/titles/t1");
  });

  it("does not repeat the title used to open the actor", async () => {
    render(await PersonDetail({ id: "42", mode: "public", titleId: "t1" }));

    expect(screen.queryByText("Series")).not.toBeInTheDocument();
  });
});

import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps type-scale sizes beside a text colour", () => {
    expect(cn("text-meta text-white/50")).toBe("text-meta text-white/50");
    expect(cn("text-xxs", "text-white")).toBe("text-xxs text-white");
  });
  it("still lets a later size win", () => {
    expect(cn("text-sm", "text-body")).toBe("text-body");
  });
});

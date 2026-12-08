import { describe, expect, it } from "vitest";
import { newTabLink } from "./newTabLink";

describe("newTabLink", () => {
  it("opens in a new tab safely and tells screen readers", () => {
    const link = newTabLink("https://example.org/", "Example");

    expect(link.href).toBe("https://example.org/");
    expect(link.target).toBe("_blank");
    expect(link.rel).toBe("noopener");
    expect(link.textContent).toBe("Example (opens in a new tab)");
    expect(link.querySelector(".visually-hidden")?.textContent).toBe(" (opens in a new tab)");
  });
});

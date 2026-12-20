import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Species } from "./species";
import { speciesIcon } from "./catalog";
import {
  matchesSearch,
  renderSpeciesPicker,
  SERIES_COLORS,
  type PickerApi,
} from "./speciesPicker";

const manySpecies: Species[] = Array.from({ length: 10 }, (_, index) => ({
  id: `s${index}`,
  commonName: `Species ${index}`,
  scientificName: `Scientific ${index}`,
}));

let container: HTMLElement;
const handlers = { onSelect: vi.fn(), onDeselect: vi.fn() };

function checkbox(id: string): HTMLInputElement {
  return container.querySelector(`input[value="${id}"]`) as HTMLInputElement;
}

function toggle(id: string): void {
  checkbox(id).click();
}

function clearButton(): HTMLButtonElement {
  return Array.from(container.querySelectorAll("button")).find(
    (button) => button.textContent === "Clear all",
  ) as HTMLButtonElement;
}

beforeEach(() => {
  container = document.createElement("div");
  // Clicks only toggle checkboxes that are attached to the document.
  document.body.replaceChildren(container);
  handlers.onSelect.mockReset();
  handlers.onDeselect.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("renderSpeciesPicker", () => {
  it("shows a loading state until species arrive", async () => {
    let resolve: (species: Species[]) => void = () => {};
    const rendering = renderSpeciesPicker(
      container,
      () => new Promise((r) => (resolve = r)),
      handlers,
    );
    expect(container.textContent).toContain("Loading animals");

    resolve(manySpecies);
    await rendering;
    expect(container.textContent).not.toContain("Loading animals");
    expect(container.querySelectorAll("input[type=checkbox]")).toHaveLength(10);
  });

  it("shows an empty state", async () => {
    await renderSpeciesPicker(container, async () => [], handlers);

    expect(container.textContent).toContain("No animals available");
    expect(container.querySelector("input")).toBeNull();
  });

  it("shows a failed state that can retry", async () => {
    const load = vi
      .fn<() => Promise<Species[]>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(manySpecies);

    await renderSpeciesPicker(container, load, handlers);
    expect(container.textContent).toContain("Could not load animals");

    container.querySelector("button")?.click();
    await vi.waitFor(() => expect(container.querySelector("input")).not.toBeNull());
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("gives each selected species its own colour", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);

    toggle("s0");
    toggle("s1");

    const colors = handlers.onSelect.mock.calls.map((call) => call[1]);
    expect(colors).toEqual(SERIES_COLORS.slice(0, 2));
  });

  it("keeps colours stable and reuses freed ones", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);

    toggle("s0");
    toggle("s1");
    toggle("s0");
    expect(handlers.onDeselect).toHaveBeenCalledWith(manySpecies[0]);

    toggle("s2");
    expect(handlers.onSelect.mock.lastCall?.[1]).toBe(SERIES_COLORS[0]);
    // s1 was never repainted.
    expect(handlers.onSelect.mock.calls[1][1]).toBe(SERIES_COLORS[1]);
  });

  it("stops at the colour limit and frees up after a deselect", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);

    expect(container.textContent).toContain(`pick up to ${SERIES_COLORS.length}`);
    SERIES_COLORS.forEach((_, index) => toggle(`s${index}`));
    expect(checkbox("s9").disabled).toBe(true);
    expect(container.textContent).toContain(
      `${SERIES_COLORS.length} of ${SERIES_COLORS.length} picked`,
    );
    expect(checkbox("s0").disabled).toBe(false);

    toggle("s0");
    expect(checkbox("s9").disabled).toBe(false);
  });

  it("shows status text and a retry button for a row", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);
    toggle("s0");
    const status = handlers.onSelect.mock.calls[0][2];
    const retry = vi.fn();

    status.set("Could not load", retry);
    expect(container.textContent).toContain("Could not load");
    (container.querySelector(".species-status button") as HTMLButtonElement).click();
    expect(retry).toHaveBeenCalled();

    toggle("s0");
    expect(container.textContent).not.toContain("Could not load");
  });

  it("shows each species as a card with an icon, outlined in its colour when picked", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);

    const card = checkbox("s0").closest(".species-card") as HTMLElement;
    expect(card.querySelector(".card-icon")?.textContent).toBe(speciesIcon("s0"));
    toggle("s0");
    expect(card.style.getPropertyValue("--series")).toBe(SERIES_COLORS[0]);
    toggle("s0");
    expect(card.style.getPropertyValue("--series")).toBe("");
  });

  it("clears the whole selection", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);
    expect(clearButton().disabled).toBe(true);

    toggle("s0");
    toggle("s1");
    clearButton().click();

    expect(handlers.onDeselect).toHaveBeenCalledTimes(2);
    expect(checkbox("s0").checked).toBe(false);
    expect(clearButton().disabled).toBe(true);
  });

  it("groups cards under second-level headings", async () => {
    const mixed: Species[] = [
      { id: "lion", commonName: "Lion", scientificName: "Panthera leo" },
      { id: "bald-eagle", commonName: "Bald eagle", scientificName: "Haliaeetus" },
      { id: "tiger", commonName: "Tiger", scientificName: "Panthera tigris" },
    ];
    await renderSpeciesPicker(container, async () => mixed, handlers);

    const groups = [...container.querySelectorAll(".species-group")].map((group) => [
      group.querySelector("h2")?.textContent,
      [...group.querySelectorAll("input")].map((input) => input.value),
    ]);
    expect(groups).toEqual([
      ["Big cats", ["lion", "tiger"]],
      ["Birds", ["bald-eagle"]],
    ]);
  });

  it("shows data badges from the summary, and works without one", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers, {
      loadSummary: async () => ({ s0: { sightings: 5, tracks: 0 } }),
    });
    const badges = (id: string) =>
      [...(checkbox(id).closest(".species-card")?.querySelectorAll(".badge") ?? [])].map(
        (badge) => [badge.textContent, badge.classList.contains("badge-missing")],
      );

    expect(badges("s0")).toEqual([
      ["Sightings", false],
      ["Tracks: none yet", true],
    ]);
    // Screen readers hear the card's name with its badges, so missing data is spelled out.
    expect(
      checkbox("s0").closest(".species-card")?.querySelector(".badge-missing .visually-hidden")
        ?.textContent,
    ).toBe(": none yet");
    expect(badges("s1")).toEqual([]);

    await renderSpeciesPicker(container, async () => manySpecies, handlers, {
      loadSummary: async () => {
        throw new Error("down");
      },
    });
    expect(container.querySelectorAll("input[type=checkbox]")).toHaveLength(10);
  });

  it("lists picked animals in a tray that can remove them", async () => {
    const onSelectionChange = vi.fn();
    await renderSpeciesPicker(container, async () => manySpecies, handlers, {
      onSelectionChange,
    });
    const tray = container.querySelector(".picked-tray") as HTMLElement;
    expect(tray.hidden).toBe(true);

    toggle("s1");
    toggle("s0");
    expect(tray.hidden).toBe(false);
    expect([...tray.querySelectorAll("li")].map((chip) => chip.textContent)).toEqual([
      expect.stringContaining("Species 1"),
      expect.stringContaining("Species 0"),
    ]);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["s1", "s0"]);

    (tray.querySelector('[aria-label="Remove Species 1"]') as HTMLButtonElement).click();
    expect(checkbox("s1").checked).toBe(false);
    expect(handlers.onDeselect).toHaveBeenCalledWith(manySpecies[1]);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["s0"]);
  });

  it("replaces the selection with a preset, up to the colour limit", async () => {
    const many: Species[] = ["lion", "tiger", "cheetah", "puma", "giraffe"].map((id) => ({
      id,
      commonName: id,
      scientificName: id,
    }));
    let api: PickerApi | undefined;
    await renderSpeciesPicker(container, async () => many, handlers, {
      onReady: (ready) => (api = ready),
    });
    toggle("giraffe");

    const bigCats = [...container.querySelectorAll(".preset")].find((button) =>
      button.textContent?.includes("Big cats"),
    ) as HTMLButtonElement;
    bigCats.click();
    expect(checkbox("giraffe").checked).toBe(false);
    expect(["lion", "tiger", "cheetah", "puma"].every((id) => checkbox(id).checked)).toBe(
      true,
    );

    api?.pick(["giraffe", "lion", "tiger", "cheetah", "puma"]);
    expect(checkbox("giraffe").checked).toBe(true);
    expect(checkbox("puma").checked).toBe(false);
  });

  it("asks for a profile from a card or a tray chip without picking", async () => {
    const onShowProfile = vi.fn();
    await renderSpeciesPicker(container, async () => manySpecies, handlers, { onShowProfile });

    (container.querySelector('[aria-label="About Species 2"]') as HTMLButtonElement).click();
    expect(onShowProfile).toHaveBeenLastCalledWith(manySpecies[2]);
    expect(checkbox("s2").checked).toBe(false);

    toggle("s0");
    (container.querySelector(".chip-name") as HTMLButtonElement).click();
    expect(onShowProfile).toHaveBeenLastCalledWith(manySpecies[0]);
  });

  it("picks three random animals with Surprise me", async () => {
    await renderSpeciesPicker(container, async () => manySpecies, handlers);
    toggle("s0");

    const surprise = [...container.querySelectorAll(".preset")].find((button) =>
      button.textContent?.includes("Surprise me"),
    ) as HTMLButtonElement;
    surprise.click();

    const picked = [...container.querySelectorAll<HTMLInputElement>("input:checked")];
    expect(picked).toHaveLength(3);
  });

  it("adds one animal without changing the others, until colours run out", async () => {
    let api: PickerApi | undefined;
    await renderSpeciesPicker(container, async () => manySpecies, handlers, {
      onReady: (ready) => (api = ready),
    });
    toggle("s0");

    expect(api?.add("s5")).toBe(true);
    expect(checkbox("s0").checked && checkbox("s5").checked).toBe(true);
    expect(api?.add("s5")).toBe(true);
    expect(api?.add("s6")).toBe(true);
    expect(api?.add("s7")).toBe(true);
    expect(api?.add("s8")).toBe(false);
    expect(api?.add("missing")).toBe(false);
  });

  it("filters cards and groups as you type, with an empty state", async () => {
    const mixed: Species[] = [
      { id: "lion", commonName: "Lion", scientificName: "Panthera leo" },
      { id: "tiger", commonName: "Tiger", scientificName: "Panthera tigris" },
      { id: "bald-eagle", commonName: "Bald eagle", scientificName: "Haliaeetus" },
    ];
    await renderSpeciesPicker(container, async () => mixed, handlers);
    toggle("lion");
    const search = container.querySelector(".species-search") as HTMLInputElement;
    const shown = () =>
      [...container.querySelectorAll<HTMLElement>(".species-card")]
        .filter((card) => !card.hidden)
        .map((card) => card.querySelector("input")?.value);
    const type = (text: string) => {
      search.value = text;
      search.dispatchEvent(new Event("input"));
    };

    type("tig");
    expect(shown()).toEqual(["tiger"]);
    const birds = [...container.querySelectorAll<HTMLElement>(".species-group")][1];
    expect(birds.hidden).toBe(true);
    // Picked animals stay picked and in the tray while hidden.
    expect(checkbox("lion").checked).toBe(true);
    expect(container.querySelector(".picked-tray")?.textContent).toContain("Lion");

    type("zebra");
    expect(shown()).toEqual([]);
    expect(container.textContent).toContain('No animals match "zebra"');

    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(shown()).toEqual(["lion", "tiger", "bald-eagle"]);
    expect(container.textContent).not.toContain("No animals match");
  });
});

describe("matchesSearch", () => {
  const puma: Species = { id: "puma", commonName: "Puma (panther)", scientificName: "Puma concolor" };

  it("matches common and scientific names, ignoring case and accents", () => {
    expect(matchesSearch(puma, "PANTHER")).toBe(true);
    expect(matchesSearch(puma, "concolor")).toBe(true);
    expect(matchesSearch({ ...puma, id: "grey-wolf" }, "bear")).toBe(false);
    expect(matchesSearch(puma, "pumá")).toBe(true);
    expect(matchesSearch(puma, "")).toBe(true);
  });

  it("needs every word to match", () => {
    expect(matchesSearch(puma, "puma lion")).toBe(false);
  });
});

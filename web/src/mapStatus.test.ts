import { describe, expect, it, vi } from "vitest";
import { hideMapStatus, MAP_FAILED_MESSAGE, showMapFailed, showMapMessage } from "./mapStatus";

describe("map status", () => {
  it("shows the failure with a reload button", () => {
    const status = document.createElement("p");
    status.hidden = true;
    const reload = vi.fn();

    showMapFailed(status, reload);

    expect(status.hidden).toBe(false);
    expect(status.textContent).toContain(MAP_FAILED_MESSAGE);
    expect(status.classList.contains("map-status-failed")).toBe(true);
    const button = status.querySelector("button");
    expect(button?.textContent).toBe("Reload");
    button?.click();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("only ever shows one reload button", () => {
    const status = document.createElement("p");
    showMapFailed(status, vi.fn());
    showMapFailed(status, vi.fn());

    expect(status.querySelectorAll("button")).toHaveLength(1);
  });

  it("clears the failed state for a plain message or once hidden", () => {
    const status = document.createElement("p");
    showMapFailed(status, vi.fn());
    showMapMessage(status, "Loading map…");

    expect(status.textContent).toBe("Loading map…");
    expect(status.querySelector("button")).toBeNull();
    expect(status.classList.contains("map-status-failed")).toBe(false);

    showMapFailed(status, vi.fn());
    hideMapStatus(status);
    expect(status.hidden).toBe(true);
    expect(status.classList.contains("map-status-failed")).toBe(false);
  });
});

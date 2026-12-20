import { beforeEach, describe, expect, it, vi } from "vitest";
import { createReplayControl, type ReplayHandlers } from "./replayControl";

describe("createReplayControl", () => {
  let button: HTMLButtonElement;
  let progress: HTMLElement;
  let status: HTMLElement;

  beforeEach(() => {
    button = document.createElement("button");
    button.textContent = "▶ Play journeys";
    progress = document.createElement("span");
    status = document.createElement("p");
  });

  /** A stand-in replay that the test drives by hand. */
  function fakeReplay() {
    let handlers: ReplayHandlers | null = null;
    const stop = vi.fn(() => handlers?.onEnd());
    const play = vi.fn((next: ReplayHandlers) => {
      handlers = next;
      return stop;
    });
    return { play, stop, handlers: () => handlers as ReplayHandlers };
  }

  it("announces the start and the end of a replay", () => {
    const replay = fakeReplay();
    const beforePlay = vi.fn();
    createReplayControl({ button, progress, status }, { play: replay.play, beforePlay });

    button.click();
    expect(beforePlay).toHaveBeenCalledOnce();
    expect(button.textContent).toBe("■ Stop");
    expect(status.textContent).toBe("Replaying the journeys");

    replay.handlers().onProgress(0.5);
    expect(progress.style.width).toBe("50%");

    replay.handlers().onEnd();
    expect(button.textContent).toBe("▶ Play journeys");
    expect(progress.style.width).toBe("0px");
    expect(status.textContent).toBe("Replay finished");
  });

  it("stops a running replay when clicked again, and says so", () => {
    const replay = fakeReplay();
    createReplayControl({ button, progress, status }, { play: replay.play });

    button.click();
    button.click();
    expect(replay.stop).toHaveBeenCalledOnce();
    expect(button.textContent).toBe("▶ Play journeys");
    expect(status.textContent).toBe("Replay stopped");

    // The next click starts a new replay.
    button.click();
    expect(replay.play).toHaveBeenCalledTimes(2);
  });

  it("can be stopped from outside, e.g. when the tracks go away", () => {
    const replay = fakeReplay();
    const control = createReplayControl({ button, progress, status }, { play: replay.play });

    control.stop();
    expect(replay.stop).not.toHaveBeenCalled();

    button.click();
    control.stop();
    expect(replay.stop).toHaveBeenCalledOnce();
    expect(status.textContent).toBe("Replay stopped");
  });

  it("announces nothing when the map could not play at all", () => {
    const play = vi.fn((handlers: ReplayHandlers) => {
      handlers.onEnd();
      return () => {};
    });
    createReplayControl({ button, progress, status }, { play });

    button.click();
    expect(button.textContent).toBe("▶ Play journeys");
    expect(status.textContent).toBe("");

    // Nothing is running, so the next click tries again.
    button.click();
    expect(play).toHaveBeenCalledTimes(2);
  });
});

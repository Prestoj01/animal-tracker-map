export interface ReplayHandlers {
  onProgress(progress: number): void;
  onEnd(): void;
}

export interface ReplayElements {
  /** Starts the replay, and stops it while one is running. */
  button: HTMLElement;
  /** The bar's filled part; its width follows the replay. */
  progress: HTMLElement;
  /** A hidden status message, so screen readers hear the replay start and end. */
  status: HTMLElement;
}

export interface ReplayOptions {
  /** Starts the replay; returns a way to stop it early. */
  play(handlers: ReplayHandlers): () => void;
  /** Runs before each replay, e.g. to show the tracks if they are hidden. */
  beforePlay?(): void;
}

export interface ReplayControl {
  /** Stops a running replay; does nothing otherwise. */
  stop(): void;
}

const PLAY_LABEL = "▶ Play journeys";
const STOP_LABEL = "■ Stop";

/** Wires the "Play journeys" button to the map's replay. */
export function createReplayControl(
  { button, progress, status }: ReplayElements,
  { play, beforePlay = () => {} }: ReplayOptions,
): ReplayControl {
  let stopReplay: (() => void) | null = null;
  // Set when the replay is stopped before reaching the end, so the right outcome is announced.
  let stoppedEarly = false;

  const stop = () => {
    if (stopReplay) {
      stoppedEarly = true;
      stopReplay();
    }
  };

  button.addEventListener("click", () => {
    if (stopReplay) {
      stop();
      return;
    }
    beforePlay();
    stoppedEarly = false;
    let ended = false;
    button.textContent = STOP_LABEL;
    status.textContent = "Replaying the journeys";
    const stopper = play({
      onProgress: (fraction) => {
        progress.style.width = `${fraction * 100}%`;
      },
      onEnd: () => {
        ended = true;
        stopReplay = null;
        button.textContent = PLAY_LABEL;
        progress.style.width = "0";
        status.textContent = stoppedEarly ? "Replay stopped" : "Replay finished";
      },
    });
    if (ended) {
      // The map could not play (no tracks, or not loaded yet), so there is nothing to announce.
      status.textContent = "";
      return;
    }
    stopReplay = stopper;
  });

  return { stop };
}

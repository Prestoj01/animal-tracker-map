export const MAP_FAILED_MESSAGE =
  "The map could not be loaded. Check your connection, then reload the page.";

/**
 * Turns the map's status message into its failed state, with a button to reload.
 * The picked animals are kept in the address, so reloading brings them back.
 */
export function showMapFailed(
  status: HTMLElement,
  reload: () => void = () => window.location.reload(),
): void {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Reload";
  button.addEventListener("click", reload);
  status.replaceChildren(MAP_FAILED_MESSAGE, " ", button);
  // Styled to sit above the profile and Compare panels, so it is never covered.
  status.classList.add("map-status-failed");
  status.hidden = false;
}

/** Shows a plain progress message, clearing any failed state. */
export function showMapMessage(status: HTMLElement, text: string): void {
  status.textContent = text;
  status.classList.remove("map-status-failed");
  status.hidden = false;
}

/** Hides the status message once the map is working. */
export function hideMapStatus(status: HTMLElement): void {
  status.hidden = true;
  status.classList.remove("map-status-failed");
}

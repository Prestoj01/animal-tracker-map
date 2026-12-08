/**
 * A link that opens in a new tab, and says so to screen readers, which would
 * otherwise give no warning that the reader is leaving the map.
 */
export function newTabLink(href: string, text: string): HTMLAnchorElement {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.target = "_blank";
  anchor.rel = "noopener";
  const note = document.createElement("span");
  note.className = "visually-hidden";
  note.textContent = " (opens in a new tab)";
  anchor.append(text, note);
  return anchor;
}

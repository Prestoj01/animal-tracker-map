/**
 * Wraps a loader so every caller shares one request. A failed request is
 * forgotten, so the next call (such as a "Try again" button) asks again.
 */
export function once<T>(load: () => Promise<T>): () => Promise<T> {
  let request: Promise<T> | undefined;
  return () => {
    request ??= load().catch((error: unknown) => {
      request = undefined;
      throw error;
    });
    return request;
  };
}

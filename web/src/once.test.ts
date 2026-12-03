import { describe, expect, it, vi } from "vitest";
import { once } from "./once";

describe("once", () => {
  it("shares one request between callers", async () => {
    const load = vi.fn(async () => ["wolf"]);
    const shared = once(load);
    const [first, second] = await Promise.all([shared(), shared()]);
    expect(await shared()).toBe(first);
    expect(second).toBe(first);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("asks again after a failure", async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce("ok");
    const shared = once(load);
    await expect(shared()).rejects.toThrow("offline");
    expect(await shared()).toBe("ok");
    expect(load).toHaveBeenCalledTimes(2);
  });
});

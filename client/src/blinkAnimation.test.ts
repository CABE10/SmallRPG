import { afterEach, describe, expect, it, vi } from "vitest";
import { BlinkAnimation } from "./blinkAnimation";

afterEach(() => vi.useRealTimers());

describe("blink animation", () => {
  it("closes eyes after three seconds, opens them briefly, then repeats", () => {
    vi.useFakeTimers();
    const redraw = vi.fn();
    const blinks = new BlinkAnimation(redraw, () => 0);
    blinks.sync(["player"]);

    vi.advanceTimersByTime(2999);
    expect(blinks.isBlinking("player")).toBe(false);
    vi.advanceTimersByTime(1);
    expect(blinks.isBlinking("player")).toBe(true);
    vi.advanceTimersByTime(120);
    expect(blinks.isBlinking("player")).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(blinks.isBlinking("player")).toBe(true);
    expect(redraw).toHaveBeenCalledTimes(3);

    blinks.sync([]);
    vi.advanceTimersByTime(6000);
    expect(blinks.isBlinking("player")).toBe(false);
    expect(redraw).toHaveBeenCalledTimes(3);
  });

  it("supports a five-second interval and cancels timers on disconnect", () => {
    vi.useFakeTimers();
    const redraw = vi.fn();
    const blinks = new BlinkAnimation(redraw, () => 0.999999);
    blinks.sync(["player"]);

    vi.advanceTimersByTime(4999);
    expect(redraw).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(blinks.isBlinking("player")).toBe(true);
    blinks.clear();
    vi.advanceTimersByTime(5000);
    expect(redraw).toHaveBeenCalledTimes(1);
  });
});

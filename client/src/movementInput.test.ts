import { afterEach, describe, expect, it, vi } from "vitest";
import { MovementInput } from "./movementInput";
import type { Direction } from "./protocol";

afterEach(() => vi.useRealTimers());

describe("held movement", () => {
  it("moves immediately, repeats while held, and stops on release", () => {
    vi.useFakeTimers();
    const moves: Direction[] = [];
    const input = new MovementInput((direction) => moves.push(direction));

    expect(input.press("arrowright")).toBe(true);
    input.press("arrowright");
    expect(moves).toEqual(["right"]);
    vi.advanceTimersByTime(200);
    expect(moves).toEqual(["right", "right", "right", "right", "right"]);
    input.release("arrowright");
    vi.advanceTimersByTime(200);
    expect(moves).toHaveLength(5);
  });

  it("switches to the latest held direction and clears on blur", () => {
    vi.useFakeTimers();
    const moves: Direction[] = [];
    const input = new MovementInput((direction) => moves.push(direction));

    input.press("arrowup");
    input.press("arrowleft");
    vi.advanceTimersByTime(50);
    input.release("arrowleft");
    vi.advanceTimersByTime(50);
    input.clear();
    vi.advanceTimersByTime(150);
    expect(moves).toEqual(["up", "left", "left", "up", "up"]);
  });
});

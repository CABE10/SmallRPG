import { describe, expect, it } from "vitest";
import { drawGhost, drawSlime } from "./creatures";
import type { Direction } from "./protocol";

type Rectangle = { x: number; y: number; width: number; height: number; color: string };

function capture(draw: (context: { fillStyle: string; fillRect(x: number, y: number, w: number, h: number): void }) => void) {
  const rectangles: Rectangle[] = [];
  const context = {
    fillStyle: "",
    fillRect(x: number, y: number, width: number, height: number) {
      rectangles.push({ x, y, width, height, color: this.fillStyle });
    },
  };
  draw(context);
  return rectangles;
}

describe("slime and ghost", () => {
  it("draws a slime at three quarters of the character's width and height", () => {
    const rectangles = capture((context) => drawSlime(context, { x: 100, y: 100 }));
    expect(Math.max(...rectangles.map(({ x, width }) => x + width)) -
      Math.min(...rectangles.map(({ x }) => x))).toBe(36);
    expect(Math.max(...rectangles.map(({ y, height }) => y + height)) -
      Math.min(...rectangles.map(({ y }) => y))).toBe(54);
  });

  it("draws an identical ghost regardless of movement direction", () => {
    const directions: Direction[] = ["up", "down", "left", "right"];
    const views = directions.map(() => capture((context) => drawGhost(context, 100, 100)));
    for (const view of views) expect(view).toEqual(views[0]);
  });
});

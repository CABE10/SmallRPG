import { describe, expect, it } from "vitest";
import type { Player } from "./protocol";
import { drawSprite, spriteHeight, spriteWidth } from "./sprite";

type Rectangle = { x: number; y: number; width: number; height: number; color: string };

function draw(facing: Player["facing"], frame = 0, blinking = false): Rectangle[] {
  const rectangles: Rectangle[] = [];
  const context = {
    fillStyle: "",
    fillRect(x: number, y: number, width: number, height: number) {
      rectangles.push({ x, y, width, height, color: this.fillStyle });
    },
  };
  drawSprite(context, { id: "player", x: 100, y: 100, facing, health: 3, isGhost: false }, true, frame, blinking);
  return rectangles;
}

describe("character sprite", () => {
  it("keeps the width and foot position while making the sprite 1.5 times taller", () => {
    const rectangles = draw("down");
    expect(spriteWidth).toBe(48);
    expect(spriteHeight).toBe(72);
    expect(Math.min(...rectangles.map(({ x }) => x))).toBe(84);
    expect(Math.max(...rectangles.map(({ x, width }) => x + width))).toBe(132);
    expect(Math.min(...rectangles.map(({ y }) => y))).toBe(69);
    expect(Math.max(...rectangles.map(({ y, height }) => y + height))).toBe(132);
    expect(rectangles.every(({ x, y, width, height }) =>
      [x, y, width, height].every(Number.isInteger))).toBe(true);
  });

  it("shows two eyes from the front, no eyes from behind, and mirrored side profiles", () => {
    const eyes = (facing: Player["facing"]) => draw(facing)
      .filter(({ color, width, height }) => color === "#282536" && width === 3 && height === 4);
    expect(eyes("down")).toHaveLength(2);
    expect(eyes("up")).toHaveLength(0);
    expect(eyes("right")).toHaveLength(1);
    expect(eyes("left")).toHaveLength(1);
    expect(eyes("left")[0].x).toBeLessThan(eyes("right")[0].x);
  });

  it("alternates the feet while walking", () => {
    const feet = (frame: number) => draw("down", frame)
      .filter(({ color, width, height }) => color === "#282536" && width === 9 && height === 13)
      .map(({ x }) => x);
    expect(feet(1)).not.toEqual(feet(2));
  });

  it("uses blonde hair on the back of the head and closes visible eyes", () => {
    expect(draw("up").some(({ color, width, height }) =>
      color === "#e6bd64" && width === 24 && height === 18)).toBe(true);
    const closed = draw("down", 0, true);
    expect(closed.filter(({ color }) => color === "#b88062")).toHaveLength(2);
    expect(closed.filter(({ color, width }) => color === "#282536" && width === 3))
      .toHaveLength(0);
    expect(draw("left", 0, true).filter(({ color }) => color === "#b88062")).toHaveLength(1);
  });

  it("shows a purple backpack from behind and its mirrored edge from the sides", () => {
    const packColors = new Set(["#7742ab", "#4d2a70", "#ad7dd4"]);
    const packRects = (facing: Player["facing"]) => draw(facing)
      .filter(({ color }) => packColors.has(color));
    expect(packRects("up").some(({ color, width, height }) =>
      color === "#4d2a70" && width === 30 && height === 36)).toBe(true);
    expect(packRects("down")).toHaveLength(0);
    expect(packRects("right").some(({ color, width, height }) =>
      color === "#4d2a70" && width === 18 && height === 36)).toBe(true);
    expect(packRects("left").some(({ color, width, height }) =>
      color === "#4d2a70" && width === 18 && height === 36)).toBe(true);
    expect(packRects("left")[0].x).toBeGreaterThan(packRects("right")[0].x);

    const visibleColor = (facing: Player["facing"], x: number, y: number) =>
      draw(facing).filter((rect) =>
        x >= rect.x && x < rect.x + rect.width &&
        y >= rect.y && y < rect.y + rect.height).at(-1)?.color;
    expect(visibleColor("up", 94, 88)).toBe("#4d2a70");
    expect(visibleColor("up", 122, 122)).toBe("#4d2a70");
    expect(visibleColor("right", 88, 88)).toBe("#4d2a70");
  });
});

import { describe, expect, it } from "vitest";
import type { Player } from "./protocol";
import { drawSprite, spriteSize } from "./sprite";

type Rectangle = { x: number; y: number; width: number; height: number; color: string };

function draw(facing: Player["facing"], frame = 0): Rectangle[] {
  const rectangles: Rectangle[] = [];
  const context = {
    fillStyle: "",
    fillRect(x: number, y: number, width: number, height: number) {
      rectangles.push({ x, y, width, height, color: this.fillStyle });
    },
  };
  drawSprite(context, { id: "player", x: 100, y: 100, facing }, true, frame);
  return rectangles;
}

describe("character sprite", () => {
  it("renders a 48 by 48 pixel character at three times the original size", () => {
    const rectangles = draw("down");
    expect(spriteSize).toBe(48);
    expect(Math.min(...rectangles.map(({ x }) => x))).toBe(84);
    expect(Math.max(...rectangles.map(({ x, width }) => x + width))).toBe(132);
    expect(Math.min(...rectangles.map(({ y }) => y))).toBe(90);
    expect(Math.max(...rectangles.map(({ y, height }) => y + height))).toBe(132);
  });

  it("shows two eyes from the front, no eyes from behind, and mirrored side profiles", () => {
    const eyes = (facing: Player["facing"]) => draw(facing)
      .filter(({ color, width, height }) => color === "#282536" && width === 3 && height === 3);
    expect(eyes("down")).toHaveLength(2);
    expect(eyes("up")).toHaveLength(0);
    expect(eyes("right")).toHaveLength(1);
    expect(eyes("left")).toHaveLength(1);
    expect(eyes("left")[0].x).toBeLessThan(eyes("right")[0].x);
  });

  it("alternates the feet while walking", () => {
    const feet = (frame: number) => draw("down", frame)
      .filter(({ color, width, height }) => color === "#282536" && width === 9 && height === 9)
      .map(({ x }) => x);
    expect(feet(1)).not.toEqual(feet(2));
  });
});

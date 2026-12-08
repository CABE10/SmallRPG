import { describe, expect, it } from "vitest";
import { HitEffects } from "./hitEffects";
import type { Player } from "./protocol";

const player: Player = {
  id: "player", x: 100, y: 120, facing: "down", health: 3, isGhost: false,
};

function drawing() {
  const points: number[][] = [];
  return {
    points,
    context: {
      fillStyle: "",
      beginPath() {},
      moveTo(x: number, y: number) { points.push([x, y]); },
      lineTo(x: number, y: number) { points.push([x, y]); },
      closePath() {},
      fill() {},
    },
  };
}

describe("collision hit effects", () => {
  it("shows a brief flash only when health decreases, including the final ghost transition", () => {
    const effects = new HitEffects();
    const hurt = { ...player, health: 2 };
    const ghost = { ...player, health: 0, isGhost: true };
    const { context, points } = drawing();

    expect(effects.recordDamage([], [player], 0)).toBe(false);
    expect(effects.recordDamage([player], [hurt], 10)).toBe(true);
    expect(effects.recordDamage([hurt], [hurt], 20)).toBe(false);
    expect(effects.draw(context, [hurt], 100)).toBe(true);
    expect(points).toHaveLength(10);
    expect(context.fillStyle).toMatch(/^rgba\(235, 32, 45, /);
    expect(effects.draw(context, [hurt], 410)).toBe(false);

    expect(effects.recordDamage([hurt], [ghost], 500)).toBe(true);
    expect(effects.draw(context, [ghost], 600)).toBe(true);
    expect(effects.draw(context, [ghost], 900)).toBe(false);
  });

  it("removes effects for disconnected players or when cleared", () => {
    const effects = new HitEffects();
    const hurt = { ...player, health: 2 };
    const { context } = drawing();
    effects.recordDamage([player], [hurt], 0);
    expect(effects.draw(context, [], 10)).toBe(false);
    effects.recordDamage([player], [hurt], 20);
    effects.clear();
    expect(effects.draw(context, [hurt], 30)).toBe(false);
  });

  it("draws the star at 1.5 times the previous radius throughout the animation", () => {
    const effects = new HitEffects();
    const hurt = { ...player, health: 2 };
    const { context, points } = drawing();
    effects.recordDamage([player], [hurt], 0);
    effects.draw(context, [hurt], 0);
    expect(points[0][1]).toBe(player.y - 5 - 36);
    effects.draw(context, [hurt], 200);
    expect(points[10][1]).toBe(player.y - 5 - 42);
  });
});

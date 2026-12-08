import { describe, expect, it } from "vitest";
import { directionForKeys, parseGameMessage } from "./protocol";

describe("game protocol", () => {
  it("maps arrow keys and WASD to cardinal directions", () => {
    expect(directionForKeys(new Set(["arrowup"]))).toBe("up");
    expect(directionForKeys(new Set(["s"]))).toBe("down");
    expect(directionForKeys(new Set(["a"]))).toBe("left");
    expect(directionForKeys(new Set(["d"]))).toBe("right");
    expect(directionForKeys(new Set())).toBeNull();
  });

  it("accepts welcome and state updates with valid players", () => {
    const players = [{ id: "player-1", x: 320, y: 240, facing: "left", health: 0, isGhost: true }];
    const slime = { x: 160, y: 120 };
    expect(parseGameMessage(JSON.stringify({ type: "welcome", playerId: "player-1", players, slime })))
      .toEqual({ type: "welcome", playerId: "player-1", players, slime });
    expect(parseGameMessage(JSON.stringify({ type: "state", players, slime })))
      .toEqual({ type: "state", players, slime });
  });

  it("rejects malformed or incomplete server messages", () => {
    expect(() => parseGameMessage('{"type":"state","players":[{"id":"a","x":"bad","y":0}]}'))
      .toThrow("Invalid game message");
    expect(() => parseGameMessage('{"type":"welcome","players":[]}'))
      .toThrow("Invalid game message");
    expect(() => parseGameMessage('{"type":"state","players":[{"id":"a","x":0,"y":0,"facing":"diagonal"}]}'))
      .toThrow("Invalid game message");
    expect(() => parseGameMessage('{"type":"state","players":[],"slime":{"x":"bad","y":0}}'))
      .toThrow("Invalid game message");
    expect(() => parseGameMessage('{"type":"state","players":[{"id":"a","x":0,"y":0,"facing":"up","health":-1,"isGhost":false}],"slime":{"x":0,"y":0}}'))
      .toThrow("Invalid game message");
  });
});

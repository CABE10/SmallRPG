export type Direction = "up" | "down" | "left" | "right";

export interface Player {
  id: string;
  x: number;
  y: number;
  facing: Direction;
  health: number;
  isGhost: boolean;
}

export interface Slime {
  x: number;
  y: number;
}

export type GameMessage =
  | { type: "welcome"; playerId: string; players: Player[]; slime: Slime }
  | { type: "state"; players: Player[]; slime: Slime };

export function directionForKeys(keys: ReadonlySet<string>): Direction | null {
  if (keys.has("arrowup") || keys.has("w")) return "up";
  if (keys.has("arrowdown") || keys.has("s")) return "down";
  if (keys.has("arrowleft") || keys.has("a")) return "left";
  if (keys.has("arrowright") || keys.has("d")) return "right";
  return null;
}

export function parseGameMessage(raw: string): GameMessage {
  const value: unknown = JSON.parse(raw);
  if (typeof value !== "object" || value === null || !("type" in value) ||
      !("players" in value) || !Array.isArray(value.players) ||
      !value.players.every(isPlayer) ||
      !("slime" in value) || !isSlime(value.slime)) {
    throw new Error("Invalid game message");
  }
  if (value.type === "state") {
    return { type: "state", players: value.players, slime: value.slime };
  }
  if (value.type === "welcome" && "playerId" in value &&
      typeof value.playerId === "string") {
    return { type: "welcome", playerId: value.playerId, players: value.players, slime: value.slime };
  }
  throw new Error("Invalid game message");
}

function isPlayer(value: unknown): value is Player {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "x" in value && typeof value.x === "number" && Number.isFinite(value.x) &&
    "y" in value && typeof value.y === "number" && Number.isFinite(value.y) &&
    "facing" in value && (value.facing === "up" || value.facing === "down" ||
      value.facing === "left" || value.facing === "right") &&
    "health" in value && typeof value.health === "number" &&
    Number.isInteger(value.health) && value.health >= 0 && value.health <= 3 &&
    "isGhost" in value && typeof value.isGhost === "boolean";
}

function isSlime(value: unknown): value is Slime {
  return typeof value === "object" && value !== null &&
    "x" in value && typeof value.x === "number" && Number.isFinite(value.x) &&
    "y" in value && typeof value.y === "number" && Number.isFinite(value.y);
}

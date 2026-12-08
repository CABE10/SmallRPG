export type Direction = "up" | "down" | "left" | "right";

export interface Player {
  id: string;
  x: number;
  y: number;
  facing: Direction;
}

export type GameMessage =
  | { type: "welcome"; playerId: string; players: Player[] }
  | { type: "state"; players: Player[] };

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
      !value.players.every(isPlayer)) {
    throw new Error("Invalid game message");
  }
  if (value.type === "state") {
    return { type: "state", players: value.players };
  }
  if (value.type === "welcome" && "playerId" in value &&
      typeof value.playerId === "string") {
    return { type: "welcome", playerId: value.playerId, players: value.players };
  }
  throw new Error("Invalid game message");
}

function isPlayer(value: unknown): value is Player {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "x" in value && typeof value.x === "number" && Number.isFinite(value.x) &&
    "y" in value && typeof value.y === "number" && Number.isFinite(value.y) &&
    "facing" in value && (value.facing === "up" || value.facing === "down" ||
      value.facing === "left" || value.facing === "right");
}

import { directionForKeys, type Direction } from "./protocol";

export class MovementInput {
  private readonly held = new Map<string, Direction>();
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly move: (direction: Direction) => void) {}

  press(key: string): boolean {
    const direction = directionForKeys(new Set([key]));
    if (!direction) return false;
    if (this.held.has(key)) return true;

    this.held.set(key, direction);
    this.move(direction);
    if (this.timer === null) {
      this.timer = setInterval(() => {
        const active = this.activeDirection();
        if (active) this.move(active);
      }, 50);
    }
    return true;
  }

  release(key: string): void {
    const wasActive = Array.from(this.held.keys()).at(-1) === key;
    if (!this.held.delete(key)) return;
    const active = this.activeDirection();
    if (active && wasActive) this.move(active);
    if (!active) this.clear();
  }

  clear(): void {
    this.held.clear();
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  private activeDirection(): Direction | null {
    return Array.from(this.held.values()).at(-1) ?? null;
  }
}

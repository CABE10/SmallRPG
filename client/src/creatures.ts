import type { Slime } from "./protocol";

type CreatureContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

export function drawSlime(context: CreatureContext, slime: Slime): void {
  const x = slime.x - 10;
  const y = slime.y - 22;
  const fill = (dx: number, dy: number, width: number, height: number, color: string) => {
    context.fillStyle = color;
    context.fillRect(x + dx, y + dy, width, height);
  };
  fill(2, 48, 36, 5, "rgba(12, 35, 29, 0.35)");
  fill(12, 0, 16, 8, "#a8e875");
  fill(8, 8, 24, 6, "#a8e875");
  fill(4, 14, 32, 8, "#83d464");
  fill(2, 22, 36, 22, "#65bb5c");
  fill(6, 44, 28, 10, "#4a9654");
  fill(9, 17, 7, 5, "#c8f49b");
  fill(12, 29, 5, 6, "#243c35");
  fill(24, 29, 5, 6, "#243c35");
  fill(17, 39, 7, 3, "#3d7651");
}

export function drawGhost(context: CreatureContext, x: number, y: number): void {
  const left = x - 16;
  const top = y - 40;
  const fill = (dx: number, dy: number, width: number, height: number, color: string) => {
    context.fillStyle = color;
    context.fillRect(left + dx, top + dy, width, height);
  };
  fill(5, 4, 38, 12, "#dce9f5");
  fill(2, 16, 44, 34, "#eaf3ff");
  fill(4, 50, 8, 13, "#eaf3ff");
  fill(16, 50, 9, 18, "#eaf3ff");
  fill(30, 50, 12, 11, "#eaf3ff");
  fill(12, 26, 6, 9, "#536c8b");
  fill(29, 26, 6, 9, "#536c8b");
}

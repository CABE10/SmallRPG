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
  fill(8, 68, 32, 3, "rgba(12, 35, 29, 0.25)");
  fill(14, 3, 20, 3, "#84afc3");
  fill(8, 6, 32, 6, "#84afc3");
  fill(5, 12, 38, 9, "#84afc3");
  fill(2, 21, 44, 33, "#84afc3");
  fill(5, 54, 38, 6, "#84afc3");
  fill(5, 60, 9, 6, "#84afc3");
  fill(19, 60, 10, 9, "#84afc3");
  fill(34, 60, 9, 6, "#84afc3");

  fill(14, 6, 20, 3, "#f1fbff");
  fill(8, 9, 32, 12, "#f1fbff");
  fill(5, 21, 38, 30, "#e1f4fc");
  fill(8, 51, 32, 9, "#c8e9f4");
  fill(8, 60, 3, 3, "#c8e9f4");
  fill(22, 60, 4, 6, "#c8e9f4");
  fill(37, 60, 3, 3, "#c8e9f4");
  fill(10, 15, 5, 9, "#ffffff");
  fill(8, 36, 5, 4, "#efcbdc");
  fill(35, 36, 5, 4, "#efcbdc");
  fill(14, 25, 6, 9, "#3d6078");
  fill(28, 25, 6, 9, "#3d6078");
  fill(15, 26, 2, 2, "#ffffff");
  fill(29, 26, 2, 2, "#ffffff");
  fill(21, 39, 6, 3, "#68899b");
}

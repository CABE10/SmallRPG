import type { Player } from "./protocol";

const scale = 3;
const tileSize = 16;
export const spriteWidth = tileSize * scale;
export const spriteHeight = spriteWidth * 1.5;
type SpriteContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

export function drawSprite(
  context: SpriteContext,
  player: Player,
  isMe: boolean,
  frame: number,
  blinking: boolean,
): void {
  const originX = player.x - (spriteWidth - tileSize) / 2;
  const groundY = player.y + (spriteWidth + tileSize) / 2;
  const originY = groundY - spriteHeight;
  const verticalScale = spriteHeight / tileSize;
  const coat = isMe ? "#b97746" : "#517da2";
  const hat = isMe ? "#f5cb59" : "#7bc8eb";
  const hair = "#865c3a";
  const outline = "#392e46";
  const skin = "#f4cba3";
  const boots = "#282536";
  const pack = "#7742ab";
  const packShade = "#4d2a70";
  const packHighlight = "#ad7dd4";
  const mirror = player.facing === "left";
  const fill = (x: number, y: number, width: number, height: number, color: string) => {
    context.fillStyle = color;
    context.fillRect(
      originX + (mirror ? tileSize - x - width : x) * scale,
      originY + Math.round(y * verticalScale),
      width * scale,
      Math.round((y + height) * verticalScale) - Math.round(y * verticalScale),
    );
  };

  fill(0, 15, 16, 1, "rgba(12, 35, 29, 0.35)");
  const stride = frame === 0 ? 0 : frame % 2 === 0 ? 1 : -1;
  fill(4 + stride, 13, 3, 3, boots);
  fill(9 - stride, 13, 3, 3, boots);
  fill(3, 8, 10, 5, outline);
  fill(4, 8, 8, 5, coat);
  fill(2, 9, 2, 4, skin);
  fill(12, 9, 2, 4, skin);

  if (player.facing === "up") {
    fill(5, 2, 6, 2, hat);
    fill(4, 4, 8, 4, hair);
    fill(4, 8, 2, 4, packShade);
    fill(10, 8, 2, 4, packShade);
    fill(5, 8, 6, 5, packShade);
    fill(6, 9, 4, 3, pack);
    fill(6, 9, 4, 1, packHighlight);
    fill(7, 11, 2, 1, packShade);
  } else if (player.facing === "down") {
    fill(4, 2, 8, 3, hat);
    fill(5, 4, 6, 4, skin);
    fill(6, 5, 1, 1, blinking ? "#b88062" : boots);
    fill(9, 5, 1, 1, blinking ? "#b88062" : boots);
  } else {
    fill(4, 2, 7, 3, hat);
    fill(5, 4, 6, 4, skin);
    fill(9, 5, 1, 1, blinking ? "#b88062" : boots);
    fill(11, 6, 1, 1, skin);
    fill(4, 9, 2, 4, hair);
    fill(3, 9, 3, 4, packShade);
    fill(3, 10, 2, 2, pack);
    fill(3, 10, 2, 1, packHighlight);
  }
}

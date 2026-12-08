import type { Player } from "./protocol";

type EffectContext = Pick<CanvasRenderingContext2D,
  "fillStyle" | "beginPath" | "moveTo" | "lineTo" | "closePath" | "fill">;

export class HitEffects {
  private readonly started = new Map<string, number>();

  recordDamage(previous: Player[], current: Player[], now: number): boolean {
    let hit = false;
    for (const player of current) {
      const old = previous.find((entry) => entry.id === player.id);
      if (old && player.health < old.health) {
        this.started.set(player.id, now);
        hit = true;
      }
    }
    return hit;
  }

  draw(context: EffectContext, players: Player[], now: number): boolean {
    for (const [id, start] of this.started) {
      const player = players.find((entry) => entry.id === id);
      const progress = (now - start) / 400;
      if (!player || progress >= 1) {
        this.started.delete(id);
        continue;
      }

      const radius = 36 + progress * 12;
      context.fillStyle = `rgba(235, 32, 45, ${((1 - progress) * 0.85).toFixed(2)})`;
      context.beginPath();
      for (let point = 0; point < 10; point++) {
        const angle = -Math.PI / 2 + point * Math.PI / 5;
        const distance = point % 2 === 0 ? radius : radius * 0.42;
        const x = player.x + 8 + Math.cos(angle) * distance;
        const y = player.y - 5 + Math.sin(angle) * distance;
        if (point === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
    }
    return this.started.size > 0;
  }

  clear(): void {
    this.started.clear();
  }
}

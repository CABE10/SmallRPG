import type { Player } from "./protocol";

type EffectContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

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

      const spread = Math.round(progress * 12);
      const alpha = (1 - progress).toFixed(2);
      context.fillStyle = `rgba(255, 75, 58, ${((1 - progress) * 0.2).toFixed(2)})`;
      context.fillRect(player.x - 19, player.y - 36, 54, 64);
      context.fillStyle = `rgba(255, 75, 58, ${alpha})`;
      context.fillRect(player.x - 19, player.y - 36, 54, 3);
      context.fillRect(player.x - 19, player.y + 25, 54, 3);
      context.fillRect(player.x - 19, player.y - 33, 3, 58);
      context.fillRect(player.x + 32, player.y - 33, 3, 58);
      context.fillStyle = `rgba(255, 225, 148, ${alpha})`;
      context.fillRect(player.x - 25 - spread, player.y - 10, 7, 5);
      context.fillRect(player.x + 34 + spread, player.y - 10, 7, 5);
      context.fillRect(player.x + 5, player.y - 47 - spread, 6, 6);
      context.fillRect(player.x + 5, player.y + 31 + spread, 6, 6);
    }
    return this.started.size > 0;
  }

  clear(): void {
    this.started.clear();
  }
}

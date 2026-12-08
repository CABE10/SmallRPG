import "./style.css";
import { parseGameMessage, type Player, type Slime } from "./protocol";
import { drawSprite } from "./sprite";
import { drawGhost, drawSlime } from "./creatures";
import { MovementInput } from "./movementInput";
import { BlinkAnimation } from "./blinkAnimation";
import { HitEffects } from "./hitEffects";

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing game element: ${selector}`);
  return element;
}

const canvas = requiredElement<HTMLCanvasElement>("#game");
const status = requiredElement<HTMLElement>("#status");
const hearts = requiredElement<HTMLElement>("#hearts");
const gameContext = canvas.getContext("2d");
if (!gameContext) throw new Error("Canvas 2D rendering is unavailable");
const context: CanvasRenderingContext2D = gameContext;

let playerId: string | null = null;
let players: Player[] = [];
let slime: Slime | null = null;
let socket: WebSocket;
const frames = new Map<string, number>();
const blinks = new BlinkAnimation(render);
const hitEffects = new HitEffects();
let hitAnimation: number | null = null;

function render(): boolean {
  context.fillStyle = "#639e65";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#80ae71";
  for (let y = 0; y < canvas.height; y += 32) {
    for (let x = 0; x < canvas.width; x += 32) {
      if ((x + y) % 64 === 0) context.fillRect(x + 4, y + 5, 4, 3);
    }
  }
  context.fillStyle = "#c7a875";
  context.fillRect(0, 224, canvas.width, 48);
  context.fillRect(304, 0, 48, canvas.height);
  if (slime) drawSlime(context, slime);
  for (const player of players) {
    if (player.isGhost) drawGhost(context, player.x, player.y);
    else drawSprite(context, player, player.id === playerId, frames.get(player.id) ?? 0,
      blinks.isBlinking(player.id));
  }
  return hitEffects.draw(context, players, performance.now());
}

function animateHits(): void {
  hitAnimation = null;
  if (render()) {
    hitAnimation = requestAnimationFrame(animateHits);
  }
}

function updateWorld(next: Player[], nextSlime: Slime): void {
  const hit = hitEffects.recordDamage(players, next, performance.now());
  slime = nextSlime;
  const self = next.find((player) => player.id === playerId);
  hearts.textContent = self ? "♥".repeat(self.health) + "♡".repeat(3 - self.health) : "♡♡♡";
  hearts.setAttribute("aria-label", self ? `${self.health} of 3 hearts` : "Health unavailable");
  if (self?.isGhost) status.textContent = "Ghost";
  const activeIds = new Set(next.map((player) => player.id));
  for (const id of frames.keys()) {
    if (!activeIds.has(id)) frames.delete(id);
  }
  for (const player of next) {
    const previous = players.find((other) => other.id === player.id);
    if (previous && (previous.x !== player.x || previous.y !== player.y)) {
      const frame = (frames.get(player.id) ?? 0) + 1;
      frames.set(player.id, frame);
      window.setTimeout(() => {
        if (frames.get(player.id) === frame) {
          frames.set(player.id, 0);
          render();
        }
      }, 180);
    }
  }
  players = next;
  blinks.sync(next.map((player) => player.id));
  render();
  if (hit && hitAnimation === null) hitAnimation = requestAnimationFrame(animateHits);
}

function clearHitEffects(): void {
  hitEffects.clear();
  if (hitAnimation !== null) cancelAnimationFrame(hitAnimation);
  hitAnimation = null;
}

function connect(): void {
  status.textContent = "Connecting...";
  playerId = null;
  players = [];
  slime = null;
  hearts.textContent = "♡♡♡";
  frames.clear();
  blinks.clear();
  clearHitEffects();
  render();
  const scheme = location.protocol === "https:" ? "wss:" : "ws:";
  socket = new WebSocket(`${scheme}//${location.host}/api/game/socket`);
  socket.addEventListener("message", (event: MessageEvent<string>) => {
    try {
      const message = parseGameMessage(event.data);
      if (message.type === "welcome") {
        playerId = message.playerId;
        status.textContent = "Connected";
      }
      updateWorld(message.players, message.slime);
    } catch (error) {
      status.textContent = "Invalid server message";
      console.error(error);
      socket.close(1003, "Invalid server message");
    }
  });
  socket.addEventListener("close", () => {
    status.textContent = "Disconnected. Reconnecting...";
    playerId = null;
    players = [];
    slime = null;
    hearts.textContent = "♡♡♡";
    frames.clear();
    blinks.clear();
    clearHitEffects();
    render();
    window.setTimeout(connect, 1500);
  });
  socket.addEventListener("error", () => {
    status.textContent = "Connection error";
  });
}

const movement = new MovementInput((direction) => {
  if (playerId && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ direction }));
  }
});
window.addEventListener("keydown", (event) => {
  if (movement.press(event.key.toLowerCase())) event.preventDefault();
});
window.addEventListener("keyup", (event) => movement.release(event.key.toLowerCase()));
window.addEventListener("blur", () => movement.clear());
canvas.addEventListener("pointerdown", () => canvas.focus());

render();
connect();
canvas.focus({ preventScroll: true });

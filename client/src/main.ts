import "./style.css";
import { directionForKeys, parseGameMessage, type Player } from "./protocol";
import { drawSprite } from "./sprite";

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing game element: ${selector}`);
  return element;
}

const canvas = requiredElement<HTMLCanvasElement>("#game");
const status = requiredElement<HTMLElement>("#status");
const gameContext = canvas.getContext("2d");
if (!gameContext) throw new Error("Canvas 2D rendering is unavailable");
const context: CanvasRenderingContext2D = gameContext;

let playerId: string | null = null;
let players: Player[] = [];
let socket: WebSocket;
const keys = new Set<string>();
const frames = new Map<string, number>();

function render(): void {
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
  for (const player of players) {
    drawSprite(context, player, player.id === playerId, frames.get(player.id) ?? 0);
  }
}

function updatePlayers(next: Player[]): void {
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
  render();
}

function connect(): void {
  status.textContent = "Connecting...";
  playerId = null;
  players = [];
  frames.clear();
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
      updatePlayers(message.players);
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
    frames.clear();
    render();
    window.setTimeout(connect, 1500);
  });
  socket.addEventListener("error", () => {
    status.textContent = "Connection error";
  });
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    if (!keys.has(key)) sendDirection(key);
    keys.add(key);
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

function sendDirection(key: string): void {
  const direction = directionForKeys(new Set([key]));
  if (direction && playerId && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ direction }));
  }
}

window.setInterval(() => {
  const direction = directionForKeys(keys);
  if (direction) sendDirection(direction);
}, 100);

render();
connect();

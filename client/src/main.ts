import "./style.css";
import { directionForKeys, parseGameMessage, type Player } from "./protocol";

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

function drawSprite(player: Player): void {
  const { x, y } = player;
  const isMe = player.id === playerId;
  context.fillStyle = "rgba(12, 35, 29, 0.35)";
  context.fillRect(x + 2, y + 14, 14, 3);
  context.fillStyle = isMe ? "#f5cb59" : "#7bc8eb";
  context.fillRect(x + 4, y + 1, 8, 6);
  context.fillStyle = "#392e46";
  context.fillRect(x + 3, y + 7, 10, 7);
  context.fillStyle = isMe ? "#b97746" : "#517da2";
  context.fillRect(x + 5, y + 7, 6, 6);
  context.fillStyle = "#f4cba3";
  context.fillRect(x + 5, y + 3, 6, 4);
  context.fillStyle = "#282536";
  context.fillRect(x + 6, y + 5, 1, 1);
  context.fillRect(x + 9, y + 5, 1, 1);
  context.fillRect(x + 4, y + 14, 3, 2);
  context.fillRect(x + 9, y + 14, 3, 2);
}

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
  for (const player of players) drawSprite(player);
}

function connect(): void {
  status.textContent = "Connecting...";
  playerId = null;
  players = [];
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
      players = message.players;
      render();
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

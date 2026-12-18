import { WebSocketServer } from "ws";
import { randomUUID } from "node:crypto";

const PORT = process.env.PORT || 3001;
const HISTORY_LIMIT = 200;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_NICKNAME_LENGTH = 24;

const wss = new WebSocketServer({ port: PORT });

/** @type {Map<string, {ws: import('ws').WebSocket, name: string, color: string}>} */
const clients = new Map();
/** @type {Array<{id: string, kind: 'chat'|'system', name?: string, color?: string, text: string, ts: number}>} */
let history = [];

const AVATAR_COLORS = [
  "#f9a8d4", // pink-300
  "#93c5fd", // blue-300
  "#86efac", // green-300
  "#fcd34d", // amber-300
  "#c4b5fd", // violet-300
  "#5eead4", // teal-300
  "#fda4af", // rose-300
  "#fdba74", // orange-300
];

function pickColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function send(ws, payload) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
}

function broadcast(payload, exceptId = null) {
  const data = JSON.stringify(payload);
  for (const [id, client] of clients) {
    if (id !== exceptId && client.ws.readyState === client.ws.OPEN) {
      client.ws.send(data);
    }
  }
}

function systemMessage(text) {
  const msg = { id: randomUUID(), kind: "system", text, ts: Date.now() };
  history.push(msg);
  if (history.length > HISTORY_LIMIT) history = history.slice(-HISTORY_LIMIT);
  broadcast({ t: "msg", message: msg });
}

function onlineUsers() {
  return [...clients.entries()].map(([id, c]) => ({ id, name: c.name, color: c.color }));
}

wss.on("connection", (ws) => {
  const id = randomUUID();
  let joined = false;

  send(ws, { t: "hello", id });

  ws.on("message", (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      return send(ws, { t: "error", message: "Invalid message format" });
    }

    if (data.t === "join" && !joined) {
      const name = String(data.name || "").trim().slice(0, MAX_NICKNAME_LENGTH);
      if (!name) return send(ws, { t: "error", message: "Nickname is required" });
      const taken = [...clients.values()].some((c) => c.name.toLowerCase() === name.toLowerCase());
      if (taken) return send(ws, { t: "error", message: "This nickname is already taken" });

      const color = pickColor(name);
      clients.set(id, { ws, name, color });
      joined = true;

      send(ws, { t: "joined", self: { id, name, color }, history });
      broadcast({ t: "users", users: onlineUsers() });
      systemMessage(`${name} joined the chat`);
      console.log(`[join] ${name} (${id}) — ${clients.size} online`);
      return;
    }

    if (!joined) return;

    if (data.t === "msg") {
      const text = String(data.text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
      if (!text) return;
      const client = clients.get(id);
      const msg = { id: randomUUID(), kind: "chat", name: client.name, color: client.color, text, ts: Date.now() };
      history.push(msg);
      if (history.length > HISTORY_LIMIT) history = history.slice(-HISTORY_LIMIT);
      broadcast({ t: "msg", message: msg });
      return;
    }

    if (data.t === "typing") {
      const client = clients.get(id);
      broadcast({ t: "typing", id, name: client.name, on: Boolean(data.on) }, id);
      return;
    }
  });

  ws.on("close", () => {
    if (!joined) return;
    const client = clients.get(id);
    clients.delete(id);
    broadcast({ t: "users", users: onlineUsers() });
    if (client) {
      systemMessage(`${client.name} left the chat`);
      console.log(`[leave] ${client.name} (${id}) — ${clients.size} online`);
    }
  });

  ws.on("error", () => {});
});

// Keep connections alive through proxies
const heartbeat = setInterval(() => {
  for (const client of clients.values()) {
    if (client.ws.readyState === client.ws.OPEN) client.ws.ping();
  }
}, 30000);

wss.on("close", () => clearInterval(heartbeat));

console.log(`Messenger WebSocket server listening on ws://localhost:${PORT}`);

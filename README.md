# Messenger

A minimal real-time web messenger: one shared room, nicknames, online presence, typing indicators and message history — all over a raw WebSocket connection.

## Features

- Join a shared room with just a nickname (duplicates are rejected)
- Real-time messaging broadcast to all connected clients
- Online users list with color-coded avatars (desktop sidebar, mobile drawer)
- Typing indicators
- System messages for joins/leaves
- In-memory message history (last 200 messages, kept for the server's uptime)
- Auto-reconnect with exponential backoff
- Dark UI, mobile-responsive, installable as a PWA

## Stack

- **Client**: React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Server**: Node.js + [`ws`](https://github.com/websockets/ws) (no framework, ~120 lines)

## Quick start

```bash
npm install

# generate PWA icons (requires Pillow: pip install pillow)
python3 scripts/make-icons.py

# terminal 1 — WebSocket server on :3001
npm run server

# terminal 2 — Vite dev server on :3000
npm run dev
```

Or run both at once:

```bash
npm run dev:all
```

Open http://localhost:3000 in two browser windows and chat between them.

## Production

```bash
npm run build   # static client → dist/
npm start       # WebSocket server on :3001
```

Serve `dist/` with any static file server. The client connects to
`ws://<host>:3001`, so the WebSocket server must be reachable on that host
(a purely static host serves the UI only — real-time delivery requires the
Node server).

Override the port with `PORT=4000 npm start`.

## How it works

```
Browser A ──ws──┐
                ├──► server/index.js ── broadcast ──► all clients
Browser B ──ws──┘        (users, messages, typing)
```

Protocol (JSON frames):

| Direction | Frame | Meaning |
|---|---|---|
| client → server | `{t:"join", name}` | join the room |
| client → server | `{t:"msg", text}` | chat message |
| client → server | `{t:"typing", on}` | typing indicator |
| server → client | `{t:"joined", self, history}` | join confirmed + history |
| server → client | `{t:"users", users}` | online list update |
| server → client | `{t:"msg", message}` | chat or system message |
| server → client | `{t:"typing", ...}` | someone is typing |
| server → client | `{t:"error", message}` | e.g. nickname taken |

## Project layout

```
server/index.js          WebSocket chat server
src/hooks/useChatSocket.ts   connection lifecycle (join/send/reconnect)
src/pages/JoinScreen.tsx     nickname entry
src/pages/ChatScreen.tsx     chat layout (header, users, messages, composer)
src/components/chat/         message bubble
src/types/chat.ts            shared protocol types
scripts/make-icons.py        generates public/icon-*.png (PWA icons)
```

## Notes

- No accounts, no database — state lives in server memory and resets on restart.
- No lockfile is committed; `npm install` resolves fresh versions within the semver ranges in `package.json`.
- Messages are capped at 1000 characters, nicknames at 24.
- Heartbeat pings every 30 s keep connections alive through proxies.

export type ConnectionState = "idle" | "connecting" | "connected" | "reconnecting" | "error";

export interface User {
  id: string;
  name: string;
  color: string;
}

export interface ChatMessage {
  id: string;
  kind: "chat" | "system";
  name?: string;
  color?: string;
  text: string;
  ts: number;
}

export type ServerEvent =
  | { t: "hello"; id: string }
  | { t: "joined"; self: User; history: ChatMessage[] }
  | { t: "users"; users: User[] }
  | { t: "msg"; message: ChatMessage }
  | { t: "typing"; id: string; name: string; on: boolean }
  | { t: "error"; message: string };

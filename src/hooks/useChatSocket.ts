import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, ConnectionState, ServerEvent, User } from "@/types/chat";

function socketUrl(): string {
  const proto = location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${location.hostname}:3001`;
}

export function useChatSocket() {
  const [state, setState] = useState<ConnectionState>("idle");
  const [self, setSelf] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [typingNames, setTypingNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const retryTimerRef = useRef<number | null>(null);
  const nicknameRef = useRef<string | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const disposedRef = useRef(false);

  const clearRetry = () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  };

  const connect = useCallback(() => {
    if (disposedRef.current) return;
    clearRetry();
    setState((s) => (s === "connected" || s === "reconnecting" ? "reconnecting" : "connecting"));
    setError(null);

    const ws = new WebSocket(socketUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      retryRef.current = 0;
      if (nicknameRef.current) {
        ws.send(JSON.stringify({ t: "join", name: nicknameRef.current }));
      }
    };

    ws.onmessage = (event) => {
      let data: ServerEvent;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      switch (data.t) {
        case "joined":
          setSelf(data.self);
          setMessages(data.history);
          setState("connected");
          retryRef.current = 0;
          break;
        case "users":
          setUsers(data.users);
          break;
        case "msg":
          setMessages((prev) => [...prev.slice(-199), data.message]);
          if (data.message.kind === "chat") {
            setTypingNames((prev) => prev.filter((n) => n !== data.message.name));
          }
          break;
        case "typing":
          setTypingNames((prev) =>
            data.on ? (prev.includes(data.name) ? prev : [...prev, data.name]) : prev.filter((n) => n !== data.name),
          );
          break;
        case "error":
          setError(data.message);
          setState("error");
          break;
      }
    };

    ws.onclose = () => {
      if (disposedRef.current) return;
      wsRef.current = null;
      if (nicknameRef.current) {
        // We had a session — try to rejoin
        const delay = Math.min(15000, 1000 * 2 ** retryRef.current++);
        setState("reconnecting");
        retryTimerRef.current = window.setTimeout(connect, delay);
      } else {
        setState("error");
        setError("Could not connect to the chat server.");
      }
    };

    ws.onerror = () => ws.close();
  }, []);

  const join = useCallback(
    (nickname: string) => {
      nicknameRef.current = nickname;
      setMessages([]);
      setUsers([]);
      setTypingNames([]);
      connect();
    },
    [connect],
  );

  const leave = useCallback(() => {
    nicknameRef.current = null;
    clearRetry();
    wsRef.current?.close();
    wsRef.current = null;
    setSelf(null);
    setMessages([]);
    setUsers([]);
    setTypingNames([]);
    setState("idle");
    setError(null);
  }, []);

  const sendMessage = useCallback((text: string) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN && text.trim()) {
      ws.send(JSON.stringify({ t: "msg", text }));
    }
  }, []);

  const sendTyping = useCallback(() => {
    const ws = wsRef.current;
    if (ws?.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ t: "typing", on: true }));
    if (typingTimeoutRef.current !== null) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ t: "typing", on: false }));
      }
    }, 2500);
  }, []);

  useEffect(() => {
    disposedRef.current = false;
    return () => {
      disposedRef.current = true;
      clearRetry();
      if (typingTimeoutRef.current !== null) window.clearTimeout(typingTimeoutRef.current);
      wsRef.current?.close();
    };
  }, []);

  return { state, self, messages, users, typingNames, error, join, leave, sendMessage, sendTyping, reconnect: connect };
}

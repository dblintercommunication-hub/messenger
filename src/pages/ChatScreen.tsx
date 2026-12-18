import { useEffect, useRef, useState } from "react";
import { LogOut, MessageCircle, RefreshCw, SendHorizonal, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import MessageBubble from "@/components/chat/MessageBubble";
import type { ChatMessage, ConnectionState, User } from "@/types/chat";

interface ChatScreenProps {
  state: ConnectionState;
  self: User;
  messages: ChatMessage[];
  users: User[];
  typingNames: string[];
  onSend: (text: string) => void;
  onTyping: () => void;
  onLeave: () => void;
  onReconnect: () => void;
}

function UserList({ users, selfId }: { users: User[]; selfId: string }) {
  return (
    <ul className="flex flex-col gap-1 p-3">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 hover:bg-accent transition-colors"
        >
          <span className="relative">
            <span
              className="grid size-8 place-items-center rounded-full text-xs font-bold text-gray-950"
              style={{ backgroundColor: user.color }}
            >
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-400" />
          </span>
          <span className="truncate text-sm">{user.name}</span>
          {user.id === selfId && (
            <span className="ml-auto rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
              you
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function TypingIndicator({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  const label =
    names.length === 1 ? `${names[0]} is typing` : names.length === 2 ? `${names.join(" and ")} are typing` : "Several people are typing";
  return (
    <p className="text-xs text-muted-foreground">
      {label}
      <span className="typing-dots" aria-hidden>
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </span>
    </p>
  );
}

export default function ChatScreen({
  state,
  self,
  messages,
  users,
  typingNames,
  onSend,
  onTyping,
  onLeave,
  onReconnect,
}: ChatScreenProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const connected = state === "connected";
  const othersTyping = typingNames.filter((n) => n !== self.name);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, othersTyping.length]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !connected) return;
    onSend(text);
    setDraft("");
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* header */}
      <header className="z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/70 px-4 backdrop-blur-md">
        <div className="grid size-8 place-items-center rounded-lg bg-primary/15 text-primary">
          <MessageCircle className="size-4.5" strokeWidth={2.2} />
        </div>
        <div className="min-w-0">
          <h1 className="font-display truncate text-[15px] font-bold leading-tight">Messenger</h1>
          <p className="text-[11px] leading-tight text-muted-foreground">General room</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
            <span className={`size-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`} />
            {connected ? `${users.length} online` : "offline"}
          </span>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-md lg:hidden" aria-label="View online users">
                <Users className="size-4.5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="p-4 pb-2">
                <SheetTitle className="font-display text-base">Online — {users.length}</SheetTitle>
                <SheetDescription className="sr-only">People currently connected to the chat</SheetDescription>
              </SheetHeader>
              <Separator />
              <UserList users={users} selfId={self.id} />
            </SheetContent>
          </Sheet>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-md"
            onClick={onLeave}
            aria-label="Leave chat"
            title="Leave chat"
          >
            <LogOut className="size-4.5" />
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* sidebar (desktop) */}
        <aside className="hidden w-64 shrink-0 flex-col border-r bg-card/40 lg:flex">
          <p className="px-4 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Online — {users.length}
          </p>
          <div className="mt-1 min-h-0 flex-1 overflow-y-auto">
            <UserList users={users} selfId={self.id} />
          </div>
        </aside>

        {/* conversation */}
        <div className="flex min-w-0 flex-1 flex-col">
          {!connected && (
            <div className="flex shrink-0 items-center gap-2 border-b bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
              <span className="conic-spinner" aria-hidden />
              Connection lost — reconnecting…
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto h-7 rounded-md px-2 text-xs"
                onClick={onReconnect}
              >
                <RefreshCw className="mr-1 size-3" />
                Retry now
              </Button>
            </div>
          )}

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-16 text-center">
                  <div className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                    <MessageCircle className="size-6" />
                  </div>
                  <p className="text-sm text-muted-foreground">No messages yet — say hi to the room.</p>
                </div>
              ) : (
                messages.map((m) => <MessageBubble key={m.id} message={m} own={m.kind === "chat" && m.name === self.name} />)
              )}
            </div>
          </div>

          <div className="shrink-0 border-t bg-background/70 px-4 py-3 backdrop-blur-md">
            <div className="mx-auto w-full max-w-2xl">
              <div className="mb-1.5 h-4">
                <TypingIndicator names={othersTyping} />
              </div>
              <form onSubmit={submit} className="flex items-center gap-2">
                <Input
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (e.target.value.trim()) onTyping();
                  }}
                  placeholder={connected ? "Type a message…" : "Waiting for connection…"}
                  maxLength={1000}
                  autoComplete="off"
                  disabled={!connected}
                  className="h-11 rounded-md"
                  aria-label="Message"
                />
                <Button
                  type="submit"
                  disabled={!connected || !draft.trim()}
                  className="size-11 shrink-0 rounded-md active:scale-[0.98] transition-transform"
                  aria-label="Send message"
                >
                  <SendHorizonal className="size-4.5" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

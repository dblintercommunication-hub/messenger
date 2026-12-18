import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ConnectionState } from "@/types/chat";

interface JoinScreenProps {
  state: ConnectionState;
  error: string | null;
  onJoin: (nickname: string) => void;
}

export default function JoinScreen({ state, error, onJoin }: JoinScreenProps) {
  const [nickname, setNickname] = useState("");
  const [validation, setValidation] = useState<string | null>(null);
  const busy = state === "connecting" || state === "reconnecting";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = nickname.trim();
    if (!name) return setValidation("Enter a nickname to join");
    if (name.length < 2) return setValidation("Nickname must be at least 2 characters");
    setValidation(null);
    onJoin(name);
  };

  return (
    <div className="relative min-h-dvh grid place-items-center overflow-hidden px-4">
      {/* ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 size-[560px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(192 100% 50%) 0%, transparent 65%)" }}
      />

      <div className="animate-rise relative w-full max-w-sm">
        <div className="rounded-2xl border bg-card p-8 shadow-2xl shadow-black/40">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <MessageCircle className="size-7" strokeWidth={2.2} />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Messenger</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Real-time chat over WebSocket. Pick a nickname and start talking.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label htmlFor="nickname" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Nickname
            </label>
            <Input
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. alex"
              maxLength={24}
              autoComplete="off"
              autoFocus
              className="h-11 rounded-md"
              aria-invalid={Boolean(validation || error)}
            />
            {validation && <p className="text-sm text-destructive">{validation}</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={busy}
              className="h-11 rounded-md font-semibold active:scale-[0.98] transition-transform"
            >
              {busy ? (
                <span className="flex items-center gap-2.5">
                  <span className="conic-spinner" aria-hidden />
                  Connecting…
                </span>
              ) : (
                "Join chat"
              )}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          One shared room · history kept for the server's uptime
        </p>
      </div>
    </div>
  );
}

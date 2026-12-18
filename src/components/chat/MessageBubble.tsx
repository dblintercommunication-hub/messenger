import { format } from "date-fns";
import type { ChatMessage } from "@/types/chat";

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

interface MessageBubbleProps {
  message: ChatMessage;
  own: boolean;
}

export default function MessageBubble({ message, own }: MessageBubbleProps) {
  if (message.kind === "system") {
    return (
      <div className="my-2 text-center">
        <span className="inline-block rounded-full border px-3 py-1 text-xs text-muted-foreground">
          {message.text} · {format(message.ts, "HH:mm")}
        </span>
      </div>
    );
  }

  if (own) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[78%]">
          <div className="rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">
            <p className="break-words text-[15px] leading-relaxed">{message.text}</p>
          </div>
          <p className="mt-1 text-right text-[11px] tabular-nums text-muted-foreground">{format(message.ts, "HH:mm")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2.5">
      <div
        className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold text-gray-950"
        style={{ backgroundColor: message.color }}
        aria-hidden
      >
        {message.name ? initials(message.name) : "?"}
      </div>
      <div className="min-w-0 max-w-[78%]">
        <p className="mb-1 ml-1 text-xs font-medium" style={{ color: message.color }}>
          {message.name}
        </p>
        <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-2.5">
          <p className="break-words text-[15px] leading-relaxed">{message.text}</p>
        </div>
        <p className="mt-1 ml-1 text-[11px] tabular-nums text-muted-foreground">{format(message.ts, "HH:mm")}</p>
      </div>
    </div>
  );
}

import { useChatSocket } from "@/hooks/useChatSocket";
import JoinScreen from "@/pages/JoinScreen";
import ChatScreen from "@/pages/ChatScreen";

export default function App() {
  const chat = useChatSocket();

  if (!chat.self) {
    return <JoinScreen state={chat.state} error={chat.error} onJoin={chat.join} />;
  }

  return (
    <ChatScreen
      state={chat.state}
      self={chat.self}
      messages={chat.messages}
      users={chat.users}
      typingNames={chat.typingNames}
      onSend={chat.sendMessage}
      onTyping={chat.sendTyping}
      onLeave={chat.leave}
      onReconnect={chat.reconnect}
    />
  );
}

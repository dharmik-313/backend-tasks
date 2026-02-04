import { useRef, useEffect } from "react";
import { Message, User, Room } from "@/types/chat";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";
import { TypingIndicator } from "./TypingIndicator";
import { Hash } from "lucide-react";

interface ChatAreaProps {
  room: string;
  messages: Message[];
  users: User[];
  currentUserId: string;
  // typingUsers: string[];
  onSendMessage: (content: string) => void;
  onTypingChange: (isTyping: boolean) => void;
}

export function ChatArea({
  room,
  messages,
  users,
  currentUserId,
  // typingUsers,
  onSendMessage,
  onTypingChange,
}: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getUserById = (userId: string) => users.find((u) => u.id === userId);
  const typingUsers = users.filter(
    (user) => user.isTyping && user.id !== currentUserId,
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
        <Hash className="w-5 h-5 text-muted-foreground" />
        <h2 className="font-semibold text-foreground">{room}</h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Hash className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-lg font-medium">Welcome to #{room}</p>
            <p className="text-sm">This is the start of the channel.</p>
          </div>
        ) : (
          messages.map((message) => {
            return (
              <MessageBubble
                key={message.id}
                message={message}
                user={message.user}
                isCurrentUser={message.user.id === currentUserId}
              />
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator */}
      <TypingIndicator users={typingUsers} />

      {/* Input */}
      <MessageInput
        roomName={room}
        onSend={onSendMessage}
        onTypingChange={onTypingChange}
      />
    </div>
  );
}

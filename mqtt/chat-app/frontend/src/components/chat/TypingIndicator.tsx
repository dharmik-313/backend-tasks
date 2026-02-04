import { User } from "@/types/chat";

interface TypingIndicatorProps {
  users: User[];
}

export function TypingIndicator({ users }: TypingIndicatorProps) {
  if (users.length === 0) return null;

  const getTypingText = () => {
    if (users.length === 1) return `${users[0].username} is typing`;
    if (users.length === 2)
      return `${users[0].username} and ${users[1].username} are typing`;
    return `${users[0].username} and ${users.length - 1} others are typing`;
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground">
      <div className="flex gap-1">
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
      </div>
      <span>{getTypingText()}</span>
    </div>
  );
}

import { Message, User } from "@/types/chat";
import { UserAvatar } from "./UserAvatar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: Message;
  user: { id: string; username: string };
  isCurrentUser?: boolean;
}

export function MessageBubble({
  message,
  user,
  isCurrentUser,
}: MessageBubbleProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-1 hover:bg-muted/30 transition-colors group",
        isCurrentUser ? "flex-row-reverse" : "",
      )}
    >
      <UserAvatar user={user.username} size="md" showStatus={false} />
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "flex items-baseline gap-2",
            isCurrentUser ? "flex-row-reverse" : "",
          )}
        >
          <span className="font-medium text-foreground">
            {isCurrentUser ? "You" : user.username}
          </span>
          <span className="text-xs text-muted-foreground">
            {format(message.timestamp, "h:mm a")}
          </span>
        </div>
        <p
          className={cn(
            "text-foreground/90 break-words w-fit max-w-full",
            isCurrentUser ? "ml-auto" : "",
          )}
        >
          {message.content}
        </p>
      </div>
    </div>
  );
}

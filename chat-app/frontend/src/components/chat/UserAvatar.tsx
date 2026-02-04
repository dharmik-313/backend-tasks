import { User } from "@/types/chat";
import { StatusIndicator } from "./StatusIndicator";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  user: string;
  showStatus?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function UserAvatar({
  user,
  showStatus = true,
  size = "md",
  className,
}: UserAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "rounded-full bg-secondary flex items-center justify-center font-medium text-foreground",
          sizeClasses[size],
        )}
      >
        {user.slice(0, 2).toUpperCase()}
      </div>
      {/* {showStatus && (
        <StatusIndicator
          status={user.status}
          size="sm"
          className="absolute -bottom-0.5 -right-0.5"
        />
      )} */}
    </div>
  );
}

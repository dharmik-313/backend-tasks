import { User } from "@/types/chat";
import { UserAvatar } from "./UserAvatar";
import { cn } from "@/lib/utils";

interface UserListProps {
  users: User[];
  currentUserId: string;
}

export function UserList({ users, currentUserId }: UserListProps) {
  const onlineUsers = users.filter(
    (u) => u.status === "online" && u.id !== currentUserId,
  );
  const offlineUsers = users.filter((u) => u.status === "offline");

  const UserGroup = ({
    title,
    userList,
  }: {
    title: string;
    userList: User[];
  }) => (
    <div className="mb-4">
      <h4 className="px-4 py-2 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
        {title} — {userList.length}
      </h4>
      <div className="flex flex-col gap-0.5">
        {userList.map((user) => (
          <div
            key={user.id}
            className={cn(
              "flex items-center gap-3 px-4 py-1.5 text-sm",
              user.status === "offline" ? "opacity-50" : "",
            )}
          >
            <UserAvatar user={user.username} size="sm" />
            <span className="text-foreground truncate">{user.username}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="py-4">
      {onlineUsers.length > 0 && (
        <UserGroup title="Online" userList={onlineUsers} />
      )}
      {offlineUsers.length > 0 && (
        <UserGroup title="Offline" userList={offlineUsers} />
      )}
    </div>
  );
}

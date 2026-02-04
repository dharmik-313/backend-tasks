import { Room } from "@/types/chat";
import { cn } from "@/lib/utils";

interface RoomListProps {
  rooms: string[];
  activeRoomId: string;
  onRoomSelect: (roomId: string) => void;
}

export function RoomList({ rooms, activeRoomId, onRoomSelect }: RoomListProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="px-3 py-2 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
        Rooms
      </h3>
      {rooms.map((room) => (
        <button
          key={room}
          onClick={() => onRoomSelect(room)}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 mx-2 rounded text-sm transition-colors",
            activeRoomId === room
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
          )}
        >
          {/* <span className="text-muted-foreground">{room.icon}</span> */}
          <span className="flex-1 text-left truncate">{room}</span>
          {/* {room.unreadCount > 0 && (
            <span className="bg-primary text-primary-foreground text-xs font-medium px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
              {room.unreadCount}
            </span>
          )} */}
        </button>
      ))}
    </div>
  );
}

import { useState, useEffect } from "react";
import { Message, Room, User } from "@/types/chat";
import { mockUsers, mockRooms, mockMessages } from "@/data/mockData";
import { RoomList } from "./RoomList";
import { UserList } from "./UserList";
import { ChatArea } from "./ChatArea";
import { StatusIndicator } from "./StatusIndicator";
import { Lobby } from "./Lobby";
import { MessageCircle, Users, Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { socket } from "@/socket";
import { toast } from "sonner";

const CURRENT_USER_ID = Date.now().toString();
const userId = localStorage.getItem("userId");

export function ChatLayout() {
  const [inLobby, setInLobby] = useState(true);
  const [rooms, setRooms] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeRoomId, setActiveRoomId] = useState("general");
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMembers, setShowMembers] = useState(true);
  const [username, setUsername] = useState("");

  // Simulate random typing
  // useEffect(() => {
  //   if (inLobby) return;
  //   const interval = setInterval(() => {
  //     const otherUsers = users.filter(
  //       (u) => u.id !== CURRENT_USER_ID && u.status === "online",
  //     );
  //     if (otherUsers.length > 0 && Math.random() > 0.7) {
  //       const randomUser =
  //         otherUsers[Math.floor(Math.random() * otherUsers.length)];
  //       setTypingUsers([randomUser.name]);
  //       setTimeout(() => setTypingUsers([]), 3000);
  //     }
  //   }, 5000);

  //   return () => clearInterval(interval);
  // }, [users, inLobby]);

  // Simulate status changes
  // useEffect(() => {
  //   if (inLobby) return;
  //   const interval = setInterval(() => {
  //     setUsers((prev) =>
  //       prev.map((user) => {
  //         if (user.id === CURRENT_USER_ID) return user;
  //         if (Math.random() > 0.9) {
  //           const statuses: ("online" | "offline" | "away")[] = [
  //             "online",
  //             "offline",
  //             "away",
  //           ];
  //           return { ...user, status: statuses[Math.floor(Math.random() * 3)] };
  //         }
  //         return user;
  //       }),
  //     );
  //   }, 10000);

  //   return () => clearInterval(interval);
  // }, [inLobby]);

  useEffect(() => {
    // USER ID
    const existingUserId = sessionStorage.getItem("userId");

    if (existingUserId) return setUserId(existingUserId);

    const newId = Date.now().toString();
    sessionStorage.setItem("userId", newId);
    setUserId(newId);
  }, []);

  // CONNECT/DISCONNECT EVENTS
  useEffect(() => {
    if (inLobby) return;

    // socket.connect();
    const onConnect = () => {
      console.log("connected to server", socket.id);
    };

    const handleError = () => {
      console.log("Could not create a connection");
      setInLobby(true);
    };

    const handleDisconnect = (reason) => {
      if (["transport close", "transport error"].includes(reason)) {
        toast.error("Server connection lost");
      }
      setInLobby(true);
    };

    socket.on("connect", onConnect);
    socket.on("connect_error", handleError);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", handleError);
      socket.off("disconnect", handleDisconnect);
    };
  }, [inLobby]);

  // MESSAGE/ROOMS/STATUS
  useEffect(() => {
    const onMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
    };

    const onNewRoom = (rooms) => {
      setRooms(rooms);
    };

    const onUserStatus = (users) => {
      setUsers(users);
    };

    const onTypingStatus = (users) => {
      setUsers(users);
    };

    socket.on("message", onMessage);
    socket.on("new-room", onNewRoom);
    socket.on("user-status", onUserStatus);
    socket.on("typing", onTypingStatus);

    () => {
      socket.off("message", onMessage);
      socket.off("new-room", onNewRoom);
      socket.off("user-status", onUserStatus);
      socket.off("typing", onTypingStatus);
    };
  }, []);

  const handleJoinRoom = async (roomId: string, username: string) => {
    try {
      socket.connect();
      setUsername(username);

      const response = await socket.emitWithAck("join", {
        roomId,
        username,
        userId,
      });

      if (!response.success) throw new Error(response.message);

      setMessages([]);

      toast.success(response.message);
      setRooms(response.rooms);
      setActiveRoomId(roomId);
      // const existingRoom = rooms.find((r) => r.id === roomId);
      // if (existingRoom) {
      //   setActiveRoomId(roomId);
      // } else {
      //   // Create a new room with the entered ID
      //   const newRoom: Room = {
      //     id: roomId,
      //     name: roomId,
      //   };
      //   setRooms((prev) => [...prev, newRoom]);
      //   setActiveRoomId(roomId);
      // }
      setInLobby(false);
    } catch (error) {
      console.log(error);

      toast.error(error.message || "SOMETHING WENT WRONG");
      socket.disconnect();
    }
  };

  const handleCreateRoom = async (roomName: string, username: string) => {
    try {
      socket.connect();
      setUsername(username);

      const roomId = roomName.toLowerCase().replace(/\s+/g, "-");
      const newRoom: Room = {
        id: roomId,
        name: roomName,
      };

      const response = await socket.emitWithAck("create", {
        roomId,
        username,
        userId,
      });

      if (!response.success) throw Error(response.message);

      toast.success(response.message, { position: "top-right" });

      setRooms(response.rooms);
      setActiveRoomId(roomId);
      setInLobby(false);
    } catch (error) {
      console.log(error);
      toast.error(error.message || "SOMETHING WENT WRONG");
      socket.disconnect();
    }
  };

  const handleLogout = () => {
    socket.disconnect();
    setInLobby(true);
  };

  if (inLobby) {
    return (
      <Lobby onJoinRoom={handleJoinRoom} onCreateRoom={handleCreateRoom} />
    );
  }

  const activeRoom = rooms.find((r) => r === activeRoomId)!;

  const roomMessages = messages.filter((m) => m.roomId === activeRoomId);

  const handleSendMessage = (content: string) => {
    const newMessage = {
      id: Date.now().toString(),
      content,
      timestamp: new Date(),
      roomId: activeRoomId,
    };
    // setMessages((prev) => [...prev, newMessage]);

    socket.send(newMessage);
  };

  const handleTypingChange = (isTyping: boolean) => {
    socket.emit("typing", { id: userId, isTyping });
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col w-60 bg-[hsl(var(--sidebar-background))] border-r border-sidebar-border transition-all duration-300",
          showSidebar
            ? "translate-x-0"
            : "-translate-x-full absolute h-full z-20",
        )}
      >
        {/* Server header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" />
            <h1 className="font-bold text-foreground">ChatsApp</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setShowSidebar(false)}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Room list */}
        <div className="flex-1 overflow-y-auto py-2">
          <RoomList
            rooms={rooms}
            activeRoomId={activeRoomId}
            onRoomSelect={(room) => handleJoinRoom(room, username)}
          />
        </div>

        {/* Current user */}
        <div className="flex items-center gap-3 px-3 py-2 bg-card/50 border-t border-sidebar-border">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-medium text-primary-foreground">
              {username.slice(0, 2).toUpperCase()}
            </div>
            <StatusIndicator
              status="online"
              size="sm"
              className="absolute -bottom-0.5 -right-0.5"
            />
          </div>
          <div className="flex items-center justify-between w-full">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {username}
              </p>
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
            <button className="cursor-pointer group" onClick={handleLogout}>
              <LogOut className="text-foreground w-4 group-hover:text-primary group-hover:scale-110 transition-all" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-border md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSidebar(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          {/* <span className="font-medium">#{activeRoom.name}</span> */}
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto"
            onClick={() => setShowMembers(!showMembers)}
          >
            <Users className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Chat area */}
          <div className="flex-1 flex flex-col min-w-0">
            <ChatArea
              room={rooms[0]}
              messages={roomMessages}
              users={users}
              currentUserId={userId}
              onSendMessage={handleSendMessage}
              onTypingChange={handleTypingChange}
            />
          </div>
          {/* Members sidebar */}
          <aside
            className={cn(
              "w-60 bg-card border-l border-border overflow-y-auto hidden md:block",
              showMembers ? "block" : "hidden",
            )}
          >
            <UserList users={users} currentUserId={userId} />
          </aside>
        </div>
      </main>
    </div>
  );
}

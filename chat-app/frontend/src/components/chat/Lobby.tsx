import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Plus, Users } from "lucide-react";

interface LobbyProps {
  onJoinRoom: (roomId: string, username: string) => void;
  onCreateRoom: (roomName: string, username: string) => void;
}

export const Lobby: React.FC<LobbyProps> = ({ onJoinRoom, onCreateRoom }) => {
  const [mode, setMode] = useState<"select" | "join" | "create">("select");
  const [roomId, setRoomId] = useState("");
  const [roomName, setRoomName] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    const existingUsername = sessionStorage.getItem("username");

    if (existingUsername) setUsername(existingUsername);
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId.trim()) {
      sessionStorage.setItem("username", username);
      onJoinRoom(roomId.trim(), username.trim());
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomName.trim()) {
      sessionStorage.setItem("username", username);
      onCreateRoom(roomName.trim(), username.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome to ChatsApp
          </h1>
          <p className="text-muted-foreground">
            Join a room or create your own
          </p>
        </div>

        {mode === "select" && (
          <div className="space-y-4">
            <Button
              onClick={() => setMode("join")}
              variant="outline"
              className="w-full h-16 text-lg justify-start gap-4 bg-card hover:bg-accent group"
            >
              <Users className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
              <div className="text-left">
                <div className="font-semibold">Join a Room</div>
                <div className="text-sm text-muted-foreground group-hover:text-foreground">
                  Enter a room ID to join
                </div>
              </div>
            </Button>
            <Button
              onClick={() => setMode("create")}
              variant="outline"
              className="w-full h-16 text-lg justify-start gap-4 bg-card hover:bg-accent group"
            >
              <Plus className="w-6 h-6 text-primary group-hover:text-primary-foreground" />
              <div className="text-left">
                <div className="font-semibold">Create a Room</div>
                <div className="text-sm text-muted-foreground group-hover:text-foreground">
                  Start a new chat room
                </div>
              </div>
            </Button>
          </div>
        )}

        {mode === "join" && (
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Join a Room
              </h2>
              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="Enter Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background border-border text-foreground"
                  autoFocus
                />
                <Input
                  type="text"
                  placeholder="Enter Room ID"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="bg-background border-border text-foreground"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode("select")}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={!roomId.trim() && !username.trim()}
              >
                Join Room
              </Button>
            </div>
          </form>
        )}

        {mode === "create" && (
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Create a Room
              </h2>
              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="Enter Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background border-border text-foreground"
                  autoFocus
                />
                <Input
                  type="text"
                  placeholder="Enter Room Name"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="bg-background border-border text-foreground"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode("select")}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={!roomName.trim() && !username.trim()}
              >
                Create Room
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

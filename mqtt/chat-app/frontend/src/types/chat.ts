export type UserStatus = "online" | "offline";

export interface User {
  id: string;
  username: string;
  status: UserStatus;
  isTyping: boolean;
}

export interface Message {
  id: string;
  roomId: string;
  user: {
    id: string;
    username: string;
  };
  content: string;
  timestamp: Date;
}

export interface Room {
  id: string;
  name: string;
}

import { User, Room, Message } from '@/types/chat';

export const mockUsers: User[] = [
  { id: '1', name: 'You', avatar: 'Y', status: 'online' },
  { id: '2', name: 'Alice Chen', avatar: 'AC', status: 'online' },
  { id: '3', name: 'Bob Smith', avatar: 'BS', status: 'away' },
  { id: '4', name: 'Carol Davis', avatar: 'CD', status: 'offline' },
  { id: '5', name: 'Dan Wilson', avatar: 'DW', status: 'online' },
];

export const mockRooms: Room[] = [
  { id: 'general', name: 'General', icon: '#', unreadCount: 0 },
  { id: 'random', name: 'Random', icon: '#', unreadCount: 3 },
  { id: 'tech', name: 'Tech Talk', icon: '#', unreadCount: 0 },
  { id: 'design', name: 'Design', icon: '#', unreadCount: 1 },
  { id: 'announcements', name: 'Announcements', icon: '📢', unreadCount: 0 },
];

export const mockMessages: Message[] = [
  { id: '1', roomId: 'general', userId: '2', content: 'Hey everyone! How\'s it going?', timestamp: new Date(Date.now() - 3600000) },
  { id: '2', roomId: 'general', userId: '3', content: 'Pretty good! Working on that new feature.', timestamp: new Date(Date.now() - 3500000) },
  { id: '3', roomId: 'general', userId: '5', content: 'Nice! Let me know if you need any help with it.', timestamp: new Date(Date.now() - 3400000) },
  { id: '4', roomId: 'general', userId: '2', content: 'Thanks Dan! Will do 👍', timestamp: new Date(Date.now() - 3300000) },
  { id: '5', roomId: 'random', userId: '4', content: 'Anyone seen that new movie?', timestamp: new Date(Date.now() - 7200000) },
  { id: '6', roomId: 'random', userId: '3', content: 'Which one?', timestamp: new Date(Date.now() - 7100000) },
  { id: '7', roomId: 'tech', userId: '5', content: 'Just discovered this awesome new library!', timestamp: new Date(Date.now() - 1800000) },
  { id: '8', roomId: 'design', userId: '2', content: 'Check out these new mockups I made', timestamp: new Date(Date.now() - 900000) },
];

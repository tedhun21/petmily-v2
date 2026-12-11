import type { CoreType } from './common.type';
import type { User } from './user.type';

export type ChatUser = Pick<User, 'id' | 'nickname' | 'photo' | 'role'>;

// --- 기존 인터페이스 유지 ---
export interface ChatMember extends CoreType {
  user: ChatUser;
  lastReadMessage: Pick<Message, 'id' | 'createdAt'> | null;
  unreadCount: number | null;
}

export interface ChatRoom extends CoreType {
  lastMessage: Pick<Message, 'id' | 'content' | 'createdAt'>;
  chatMembers: {
    meMember: ChatMember;
    otherMembers: ChatMember[];
  };
}

export interface Message extends CoreType {
  content: string;
  sender: ChatUser;
  chatRoom: ChatRoom;
}

export const MessageStatus = {
  SENDING: 'sending',
  FAILED: 'failed',
} as const;

export type MessageStatus = (typeof MessageStatus)[keyof typeof MessageStatus];

export type PendingMessage = {
  tempId: string;
  content: string;
  sender: ChatUser;
  status: MessageStatus;
};

export type ChatMessage = Message | PendingMessage;

export interface AckPayload {
  success: boolean;
  data: { message?: Message; tempId: string };
  error?: { code: string; message: string };
}

export interface ChatReadUpdatePayload {
  readBy: number;
  lastReadMessageId: number;
  lastReadMessageCreatedAt: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  content_type?: string;
  created_at?: Date | string;
  loading?: boolean;
  attachment?: { name: string };
  attachments?: Array<{
    id: string;
    file_name: string;
    file_type: string;
    file_size: number;
    thumbnail_path: string;
    storage_path: string;
    uploading?: boolean;
    error?: string;
  }>;
}

export interface ConversationMetadata {
  id: string;
  title: string;
  created_at?: Date | string;
}

export interface Conversation extends ConversationMetadata {
  messages: Message[];
}

export interface MessagePairResponse {
  user: Message;
  assistant: Message;
}

export type ChatState = {
  conversations: Conversation[];
  activeConversationId: string | null;
  draftMessageMode: boolean;
  sendingConversationIds: string[];
  isLoadingConversations: boolean;
  isDeletingConversationId: string | null;
};

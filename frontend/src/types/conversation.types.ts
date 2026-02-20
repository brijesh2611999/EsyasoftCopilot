export interface ConversationItem {
  id: string; // Used in list/get response
  conversation_id?: string; // Used in create response
  LoginID?: string; // List response
  loginId?: string; // Create response
  title: string;
  created_at: string;
  updated_at: string;
  message_count?: number;
}

export interface ConversationListResponse {
  Table: ConversationItem[];
}

export interface CreateConversationRequest {
  LoginID: string;
  title: string;
}

export interface ListConversationRequest {
  LoginID: string;
  limit: number;
  offset: number;
}

export interface GetConversationRequest {
  conversation_id: string;
}

export interface UpdateConversationRequest {
  conversation_id: string;
  title: string;
}

export interface DeleteConversationRequest {
  conversation_id: string;
}

// ==========================================
// MESSAGE TYPES
// ==========================================

export interface MessageItem {
  id: string; // Used in list response
  message_id?: string; // Used in create response
  conversation_id: string;
  role_name: string;
  content: string;
  content_type: string;
  created_at: string;
  // Attachment fields (flat structure from API)
  id1?: string; // Attachment ID
  attached_file?: string;
  file_type?: string;
  storage_path?: string;
  file_size?: number;
  thumbnail_path?: string;
  created_at1?: string;
}

export interface MessageListResponse {
  Table: MessageItem[];
}

export interface CreateMessageRequest {
  conversation_id: string;
  role_name: string;
  content: string;
  content_type: string;
  loginID: string;
  userName: string;
  userEmail: string;
  entityID: string;
  consumerNumber: string;
  RoleID: string;
  HierarchyID: string;
  HierarchyName: string;
  OfficeID: string;
  OfficeName: string;
  question?: string;
  sql_query?: string;
  RoleName?: string;
}

export interface ListMessageRequest {
  conversation_id: string;
  limit: number;
}

export interface GetMessageRequest {
  message_id: string;
}

export interface DeleteMessageRequest {
  message_id: string;
}

export interface AttachmentItem {
  id: string;
  message_id: string;
  attached_file: string;
  file_type: string;
  storage_path: string;
  file_size: number;
  thumbnail_path: string;
  created_at: string;
}

export interface AttachmentListResponse {
  Table: AttachmentItem[];
}

export interface CreateAttachmentRequest {
  imageFile: File;
  messageId: string;
  endpoint: string;
}

export interface ListAttachmentRequest {
  message_id: string;
}

export interface GetAttachmentRequest {
  attachment_id: string;
}

export interface UploadAttachmentResponse {
  id: string;
  message_id: string;
  attached_file: string;
  file_type: string;
  storage_path: string;
  file_size: number;
  thumbnail_path: string;
  created_at: string;
}

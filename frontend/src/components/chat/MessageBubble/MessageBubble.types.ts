export interface MessageBubbleProps {
  id?: string;
  role: "user" | "assistant";
  content: string;
  content_type?: string;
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
  onRefresh?: () => void;
  onEdit?: (editedText: string) => void;
  created_at?: string | Date;
  conversation_id?: string;
}

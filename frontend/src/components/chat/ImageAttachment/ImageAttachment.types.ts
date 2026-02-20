export interface ImageAttachmentProps {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  thumbnailPath: string;
  storagePath: string;
  uploading?: boolean;
  error?: string;
}

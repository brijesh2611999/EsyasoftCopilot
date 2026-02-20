import { axiosClient } from "./axiosClient";
import type { LoginCredentials, LogoutRequest } from "@/types/auth.types";

export const authApi = {
  login(credentials: LoginCredentials) {
    return axiosClient.post("/Login", {
      deviceID: credentials.deviceID,
      username: credentials.username,
      password: credentials.password,
    });
  },

  refreshToken() {
    return axiosClient.post("/refresh");
  },

  logout(logoutData: LogoutRequest) {
    return axiosClient.post("/Logout", logoutData);
  },
};

import type {
  CreateConversationRequest,
  ListConversationRequest,
  GetConversationRequest,
  UpdateConversationRequest,
  DeleteConversationRequest,
  ConversationListResponse,
  CreateMessageRequest,
  ListMessageRequest,
  GetMessageRequest,
  DeleteMessageRequest,
  MessageListResponse,
} from "@/types/conversation.types";

export const conversationApi = {
  create(payload: CreateConversationRequest) {
    return axiosClient.post(
      "/MRDynamicAPI/Conversation/createConversation",
      payload,
    );
  },

  list(payload: ListConversationRequest) {
    return axiosClient.post<ConversationListResponse>(
      "/MRDynamicAPI/Conversation/listConversation",
      payload,
    );
  },

  get(payload: GetConversationRequest) {
    return axiosClient.post<ConversationListResponse>(
      "/MRDynamicAPI/Conversation/getConversation",
      payload,
    );
  },

  update(payload: UpdateConversationRequest) {
    return axiosClient.post(
      "/MRDynamicAPI/Conversation/updateConversation",
      payload,
    );
  },

  delete(payload: DeleteConversationRequest) {
    return axiosClient.post(
      "/MRDynamicAPI/Conversation/deleteConversation",
      payload,
    );
  },
};

export const messageApi = {
  create(payload: CreateMessageRequest) {
    return axiosClient.post("/MRDynamicAPI/Messages/createMessage", payload);
  },

  list(payload: ListMessageRequest) {
    return axiosClient.post<MessageListResponse>(
      "/MRDynamicAPI/Messages/listMessage",
      payload,
    );
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  get(_payload: GetMessageRequest) {
    return axiosClient.post<MessageListResponse>(
      "/MRDynamicAPI/Messages/getMessage",
    );
  },

  delete(payload: DeleteMessageRequest) {
    return axiosClient.post("/MRDynamicAPI/Messages/deleteMessage", payload);
  },

  submitFeedback(payload: {
    conversation_id: string;
    message_id: string;
    feedback_type: "Good" | "Bad";
    feedback_message: string;
  }) {
    return axiosClient.post("/MRDynamicAPI/message/feedbackCreate", payload);
  },
};

export const chatApi = {
  fetchConversations() {
    return axiosClient.get("/api/conversations");
  },

  fetchMessages(conversationId: string) {
    return axiosClient.get(`/api/messages/${conversationId}`);
  },

  createConversation(title: string) {
    return axiosClient.post("/api/conversations", { title });
  },

  deleteConversation(conversationId: string) {
    return axiosClient.delete(`/api/conversations/${conversationId}`);
  },

  deleteAllConversations() {
    return axiosClient.delete("/api/conversations");
  },

  sendMessage(
    conversationId: string,
    message: string,
    language?: string,
    signal?: AbortSignal,
  ) {
    return axiosClient.post(
      "/api/messages",
      {
        conversationId,
        message,
        language,
      },
      { signal },
    );
  },

  stopMessage(conversationId: string) {
    return axiosClient.post("/api/messages/stop", {
      conversation_id: conversationId,
    });
  },

  deleteMessagesAfter(conversationId: string, messageId: string) {
    return axiosClient.delete(
      `/api/messages/${conversationId}/${messageId}/after`,
    );
  },
};

export const ocrApi = {
  extractText(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return axiosClient.post("/api/ocr/extract-text", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export const transcribeApi = {
  transcribeAudio(blob: Blob, method: string, language?: string) {
    const formData = new FormData();
    formData.append("file", blob, "voice.wav");
    formData.append("method", method);
    if (language) {
      formData.append("language", language);
    }
    return axiosClient.post("/api/speech-service/transcribe", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export const ttsApi = {
  synthesizeText(text: string, language: string = "en") {
    return axiosClient.post(
      "/api/speech-service",
      { text, language },
      {
        responseType: "blob",
      },
    );
  },
};

import type {
  ListAttachmentRequest,
  GetAttachmentRequest,
  AttachmentListResponse,
  UploadAttachmentResponse,
} from "@/types/attachment.types";

export const attachmentApi = {
  async upload(
    file: File,
    messageId: string,
    endpoint: string = "createAttachment",
  ) {
    const formData = new FormData();
    formData.append("imageFile", file);
    formData.append("messageId", messageId);
    formData.append("endpoint", endpoint);

    const response = await axiosClient.post<UploadAttachmentResponse>(
      "/uniServe_UploadImageFile",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response;
  },

  listAttachments(payload: ListAttachmentRequest) {
    return axiosClient.post<AttachmentListResponse>(
      "/MRDynamicAPI/Attachment/getAttachment",
      payload,
    );
  },

  getAttachment(payload: GetAttachmentRequest) {
    return axiosClient.post<AttachmentListResponse>(
      "/MRDynamicAPI/Attachment/getAttachment",
      payload,
    );
  },
};


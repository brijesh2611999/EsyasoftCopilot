import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { conversationApi, messageApi } from "@/services/api";
import { logout } from "./authSlice";
import { generateUUID } from "@/utils/uuid";
import type { RootState } from "..";
import type { Message, ChatState } from "@/types/chat.types";
import type { ConversationItem, MessageItem } from "@/types/conversation.types";

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  draftMessageMode: true,
  sendingConversationIds: [],
  isLoadingConversations: false,
  isDeletingConversationId: null,
};

export const fetchConversations = createAsyncThunk<
  ConversationItem[],
  void,
  { state: RootState }
>("chat/fetchConversations", async (_, { getState, rejectWithValue }) => {
  const state = getState();
  const user = state.auth.user;

  if (!state.auth.isAuthenticated || !user?.loginID) {
    return rejectWithValue("Not authenticated or missing LoginID");
  }

  try {
    const { data } = await conversationApi.list({
      LoginID: user.loginID, // Use the loginID from auth state
      limit: 100, // Default limit
      offset: 0,
    });
    const normalizedData = data.Table.map((item: ConversationItem) => ({
      ...item,
      id: (item.id || item.conversation_id || "") as string,
    }));
    return normalizedData;
  } catch {
    return rejectWithValue("Failed to fetch conversations");
  }
});

// fetchMessages implemented
export const fetchMessages = createAsyncThunk<
  { conversationId: string; messages: MessageItem[] },
  string,
  { state: RootState }
>(
  "chat/fetchMessages",
  async (conversationId, { getState, rejectWithValue }) => {
    if (!getState().auth.isAuthenticated) {
      return rejectWithValue("Not authenticated");
    }

    try {
      const { data } = await messageApi.list({
        conversation_id: conversationId,
        limit: 100,
      });
      return { conversationId, messages: data.Table };
    } catch {
      return rejectWithValue("Failed to fetch messages");
    }
  },
);

export const createConversation = createAsyncThunk<
  ConversationItem,
  string,
  { state: RootState }
>("chat/createConversation", async (title, { getState, rejectWithValue }) => {
  const state = getState();
  const user = state.auth.user;

  if (!state.auth.isAuthenticated || !user?.loginID) {
    return rejectWithValue("Not authenticated");
  }

  try {
    const { data } = await conversationApi.create({
      LoginID: user.loginID,
      title,
    });

    if (data && data.Table && data.Table.length > 0) {
      const rawConvo = data.Table[0];
      const newConvo = {
        ...rawConvo,
        id: (rawConvo.conversation_id || rawConvo.id || "") as string,
      };

      try {
        localStorage.setItem("activeConversationId", newConvo.id);
      } catch {
        // ignore
      }
      return newConvo;
    }

    return data.Table[0];
  } catch {
    return rejectWithValue("Failed to create conversation");
  }
});

export const deleteConversation = createAsyncThunk<
  string,
  string,
  { state: RootState }
>(
  "chat/deleteConversation",
  async (conversationId, { getState, rejectWithValue }) => {
    const state = getState();
    if (!state.auth.isAuthenticated) {
      return rejectWithValue("Not authenticated");
    }

    await conversationApi.delete({ conversation_id: conversationId });

    if (state.chat.activeConversationId === conversationId) {
      try {
        const remainingConversations = state.chat.conversations.filter(
          (c) => c.id !== conversationId,
        );
        if (remainingConversations.length > 0) {
          localStorage.setItem(
            "activeConversationId",
            remainingConversations[0].id,
          );
        } else {
          localStorage.removeItem("activeConversationId");
        }
      } catch (err) {
        console.error("Failed to update localStorage after deletion:", err);
      }
    }

    return conversationId;
  },
);

export const updateConversation = createAsyncThunk<
  { conversationId: string; title: string },
  { conversationId: string; title: string },
  { state: RootState }
>(
  "chat/updateConversation",
  async ({ conversationId, title }, { getState, rejectWithValue }) => {
    if (!getState().auth.isAuthenticated) {
      return rejectWithValue("Not authenticated");
    }

    try {
      await conversationApi.update({
        conversation_id: conversationId,
        title,
      });
      return { conversationId, title };
    } catch {
      return rejectWithValue("Failed to update conversation");
    }
  },
);

export const deleteMessage = createAsyncThunk<
  string,
  { messageId: string; conversationId: string },
  { state: RootState }
>(
  "chat/deleteMessage",
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async ({ messageId, conversationId: _conversationId }, { getState, rejectWithValue }) => {
    if (!getState().auth.isAuthenticated) {
      return rejectWithValue("Not authenticated");
    }

    try {
      // Assuming delete payload matches expected type structure
      await messageApi.delete({ message_id: messageId });
      return messageId;
    } catch {
      return rejectWithValue("Failed to delete message");
    }
  },
);

export const deleteAllConversations = createAsyncThunk<
  void,
  void,
  { state: RootState }
>(
  "chat/deleteAllConversations",
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async (_payload, { getState: _getState, rejectWithValue: _rejectWithValue }) => {
    // Not supported
    return;
  });

export const sendMessage = createAsyncThunk<
  {
    conversationId: string;
    user: MessageItem | null;
    assistant?: MessageItem | null;
    optimisticId: string;
    uploadedAttachments?: Array<{
      id: string;
      file_name: string;
      file_type: string;
      file_size: number;
      thumbnail_path: string;
      storage_path: string;
    }>;
  },
  {
    conversationId: string;
    message: string;
    optimisticId: string;
    language?: string;
    files?: File[];
  },
  { state: RootState }
>(
  "chat/sendMessage",
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async (payload, { getState, rejectWithValue, signal: _signal }) => {
    const state = getState();
    if (!state.auth.isAuthenticated) {
      return rejectWithValue("Not authenticated");
    }

    const user = state.auth.user;
    if (!user) {
      return rejectWithValue("User not found");
    }

    try {
      // 1. Create User Message - Backend will process and return both user and assistant messages
      const { data } = await messageApi.create({
        conversation_id: payload.conversationId,
        content: payload.message,
        content_type: "text",
        loginID: user.loginID || "",
        userName: user.userName || "",
        userEmail: user.userEmail || "",
        entityID: user.entityID || "",
        consumerNumber: user.consumerNumber || "",
        role_name: "user",
        RoleID: user.RoleID || "",
        RoleName: user.RoleName || "consumer", 
        HierarchyID: user.HierarchyID || "",
        HierarchyName: user.HierarchyName || "",
        OfficeID: user.OfficeID || "",
        OfficeName: user.OfficeName || "",
      });

      // Parse response - expecting UserDBResponse and AssistantDBResponse arrays
      const userDBResponse = data?.UserDBResponse?.[0];
      const assistantDBResponse = data?.AssistantDBResponse?.[0];

      const createdUserMsg = userDBResponse
        ? {
          ...userDBResponse,
          id: userDBResponse.message_id || userDBResponse.id,
        }
        : {
          id: generateUUID(),
          conversation_id: payload.conversationId,
          role_name: "user",
          content: payload.message,
          content_type: "text",
          created_at: new Date().toISOString(),
        };

      const createdAssistantMsg = assistantDBResponse
        ? {
          ...assistantDBResponse,
          id: assistantDBResponse.message_id || assistantDBResponse.id,
        }
        : null;

      // 2. Upload attachments if any
      interface UploadedAttachment {
        id: string;
        file_name: string;
        file_type: string;
        file_size: number;
        thumbnail_path: string;
        storage_path: string;
      }
      const uploadedAttachments: UploadedAttachment[] = [];
      if (payload.files && payload.files.length > 0 && createdUserMsg.id) {
        const { attachmentApi } = await import("@/services/api");
        for (const file of payload.files) {
          try {
            const uploadRes = await attachmentApi.upload(
              file,
              createdUserMsg.id,
              "createAttachment",
            );
            uploadedAttachments.push({
              id: uploadRes.data.id,
              file_name: uploadRes.data.attached_file,
              file_type: uploadRes.data.file_type,
              file_size: uploadRes.data.file_size,
              thumbnail_path: uploadRes.data.thumbnail_path,
              storage_path: uploadRes.data.storage_path,
            });
          } catch (uploadError) {
            console.error("Failed to upload attachment:", uploadError);
          }
        }
      }

      return {
        conversationId: payload.conversationId,
        user: createdUserMsg,
        assistant: createdAssistantMsg,
        optimisticId: payload.optimisticId,
        uploadedAttachments:
          uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
      };
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error: unknown) {
      return rejectWithValue("Failed to send message");
    }
  },
);

export const stopMessage = createAsyncThunk<void, string, { state: RootState }>(
  "chat/stopMessage",
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async (_conversationId, { getState: _getState, rejectWithValue: _rejectWithValue }) => {
    // Not supported in new API yet
    return;
  },
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    startNewChat(state) {
      state.activeConversationId = null;
      state.draftMessageMode = true;
    },

    setActiveConversation(state, action) {
      state.activeConversationId = action.payload;
      state.draftMessageMode = action.payload === null;
    },

    addUserMessage(
      state,
      action: {
        payload:
        | string
        | {
          id?: string;
          text: string;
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
        };
      },
    ) {
      if (!state.activeConversationId) return;

      const convo = state.conversations.find(
        (c) => c.id === state.activeConversationId,
      );
      if (!convo) return;

      if (typeof action.payload === "string") {
        convo.messages.push({
          id: generateUUID(),
          role: "user",
          content: action.payload,
          created_at: new Date().toISOString(),
        });
      } else {
        convo.messages.push({
          id: action.payload.id || generateUUID(),
          role: "user",
          content: action.payload.text,
          attachment: action.payload.attachment,
          attachments: action.payload.attachments,
          created_at: new Date().toISOString(),
        });
      }
    },

    addAssistantLoading(state) {
      if (!state.activeConversationId) return;

      const convo = state.conversations.find(
        (c) => c.id === state.activeConversationId,
      );
      if (!convo) return;

      convo.messages.push({
        id: generateUUID(),
        role: "assistant",
        content: "",
        loading: true,
      });
    },

    removeMessagesFromIndex(
      state,
      action: { payload: { conversationId: string; messageIndex: number } },
    ) {
      const convo = state.conversations.find(
        (c) => c.id === action.payload.conversationId,
      );
      if (!convo) return;

      // Remove all messages from the specified index onwards
      convo.messages = convo.messages.slice(0, action.payload.messageIndex);
    },
  },

  extraReducers: (builder) => {
    builder
      /* ===== SEND MESSAGE ===== */
      .addCase(sendMessage.pending, (state, action) => {
        state.sendingConversationIds.push(action.meta.arg.conversationId);
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sendingConversationIds = state.sendingConversationIds.filter(
          (id) => id !== action.payload.conversationId,
        );
        const convo = state.conversations.find(
          (c) => c.id === action.payload.conversationId,
        );
        if (!convo) return;

        // Remove loading bubble
        convo.messages = convo.messages.filter(
          (m) => !(m.role === "assistant" && m.loading),
        );

        // Replace optimistic user message with real data
        const optUser = convo.messages.find(
          (m) => m.id === action.payload.optimisticId,
        );

        if (optUser && action.payload.user) {
          optUser.id = action.payload.user.id;

          // Update attachments with uploaded data from backend
          if (
            action.payload.uploadedAttachments &&
            action.payload.uploadedAttachments.length > 0
          ) {
            // Use the backend attachment data directly - no need to preserve blob URLs
            optUser.attachments = action.payload.uploadedAttachments.map(
              (uploaded) => ({
                ...uploaded,
                uploading: false, // Clear the uploading flag
              }),
            );
          }
        }

        // Add assistant reply if it exists
        if (action.payload.assistant) {
          const assistantText = action.payload.assistant.content;
          convo.messages.push({
            id: action.payload.assistant.id,
            role: "assistant",
            content: assistantText,
            content_type: action.payload.assistant.content_type,
            created_at: action.payload.assistant.created_at,
          });
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        const convoId = action.meta.arg.conversationId;

        state.sendingConversationIds = state.sendingConversationIds.filter(
          (id) => id !== convoId,
        );

        const convo = state.conversations.find((c) => c.id === convoId);
        if (!convo) return;

        // Remove loading bubble
        convo.messages = convo.messages.filter(
          (m) => !(m.role === "assistant" && m.loading),
        );

        //  USER STOPPED GENERATION
        if (
          action.payload === "Request cancelled" ||
          action.error.name === "AbortError" ||
          action.meta.aborted
        ) {
          convo.messages.push({
            id: generateUUID(),
            role: "assistant",
            content: "Response generation stopped.",
          });
          return;
        }

        // Real error
        convo.messages.push({
          id: generateUUID(),
          role: "assistant",
          content: "Something went wrong. Please try again.",
        });
      })

      /* ===== FETCH CONVERSATIONS ===== */
      .addCase(fetchConversations.pending, (state) => {
        state.isLoadingConversations = true;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoadingConversations = false;
        // Map ConversationItem to Frontend Conversation
        state.conversations = action.payload.map((c: ConversationItem) => ({
          id: c.id,
          title: c.title,
          messages: [],
        }));

        if (state.activeConversationId) {
          const exists = state.conversations.some(
            (c) => c.id === state.activeConversationId,
          );
          if (!exists) {
            state.activeConversationId = null;
            state.draftMessageMode = true;
          }
        }
      })
      .addCase(fetchConversations.rejected, (state) => {
        state.isLoadingConversations = false;
        // Keep existing conversations on error? Or clear?
        // Better to not clear if just a fetch error, but here we reset.
        state.conversations = [];
      })

      /* ===== FETCH MESSAGES ===== */
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const convo = state.conversations.find(
          (c) => c.id === action.payload.conversationId,
        );
        if (!convo) return;

        const newMessages: Message[] = action.payload.messages.map((m) => {
          const message: Message = {
            id: m.id || "",
            // Map role_name ('user'/'User', 'assistant'/'Assistant' etc) to 'user'|'assistant'
            role: m.role_name?.toLowerCase() === "user" ? "user" : "assistant",
            content: m.content || "",
            content_type: m.content_type,
            created_at: m.created_at,
          };

          // Map attachment data from flat structure to attachments array
          if (m.id1 && m.attached_file) {
            message.attachments = [{
              id: m.id1,
              file_name: m.attached_file,
              file_type: m.file_type || "",
              file_size: m.file_size || 0,
              thumbnail_path: m.thumbnail_path || "",
              storage_path: m.storage_path || "",
            }];
          }

          return message;
        });

        // Preserve optimistic/loading state if we are currently sending
        if (
          state.sendingConversationIds.includes(action.payload.conversationId)
        ) {
          const oldMessages = convo.messages;
          const lastOld = oldMessages[oldMessages.length - 1];

          // If the last message was a loading bubble, keep it
          if (lastOld?.loading) {
            const secondLastOld = oldMessages[oldMessages.length - 2];
            const lastNew = newMessages[newMessages.length - 1];

            // If we have an optimistic user message before the loading bubble
            if (secondLastOld?.role === "user") {
              const isSynced =
                lastNew?.role === "user" &&
                lastNew.content === secondLastOld.content;

              if (!isSynced) {
                newMessages.push(secondLastOld);
              }
            }

            newMessages.push(lastOld);
          }
        }

        convo.messages = newMessages;
      })

      /* ===== CREATE ===== */
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift({
          id: action.payload.id,
          title: action.payload.title,
          messages: [],
        });

        state.activeConversationId = action.payload.id;
        state.draftMessageMode = false;
      })

      /* ===== UPDATE ===== */
      .addCase(updateConversation.fulfilled, (state, action) => {
        const convo = state.conversations.find(
          (c) => c.id === action.payload.conversationId,
        );
        if (convo) {
          convo.title = action.payload.title;
        }
      })

      /* ===== DELETE ===== */
      .addCase(deleteConversation.pending, (state, action) => {
        state.isDeletingConversationId = action.meta.arg;
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        state.isDeletingConversationId = null;
        const wasActive = state.activeConversationId === action.payload;
        state.conversations = state.conversations.filter(
          (c) => c.id !== action.payload,
        );

        if (state.conversations.length === 0) {
          state.activeConversationId = null;
          state.draftMessageMode = true;
        } else if (wasActive) {
          state.activeConversationId = state.conversations[0].id;
          state.draftMessageMode = false;
        }
      })
      .addCase(deleteConversation.rejected, (state) => {
        state.isDeletingConversationId = null;
      })

      /* ===== DELETE MESSAGE ===== */
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const convo = state.conversations.find(
          (c) => c.id === action.meta.arg.conversationId,
        );
        if (convo) {
          convo.messages = convo.messages.filter(
            (m) => m.id !== action.payload,
          );
        }
      })

      /* ===== DELETE ALL ===== */
      .addCase(deleteAllConversations.fulfilled, () => initialState)

      /* ===== LOGOUT RESET ===== */
      .addCase(logout, () => initialState);
  },
});

export const {
  startNewChat,
  setActiveConversation,
  addUserMessage,
  addAssistantLoading,
  removeMessagesFromIndex,
} = chatSlice.actions;

export default chatSlice.reducer;

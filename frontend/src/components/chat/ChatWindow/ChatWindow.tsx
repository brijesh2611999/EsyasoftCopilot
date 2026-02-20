import { Stack } from "@mantine/core";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import MessageBubble from "../MessageBubble";
import {
  sendMessage,
  addAssistantLoading,
  removeMessagesFromIndex,
  addUserMessage,
  updateConversation,
  fetchMessages,
} from "@/store/slices/chatSlice";
import { requestManager } from "@/utils/requestManager";
import { generateUUID } from "@/utils/uuid";

import type { ChatWindowProps } from "./ChatWindow.types";

export default function ChatWindow({ scrollContainerRef }: ChatWindowProps) {
  const dispatch = useAppDispatch();
  const { conversations, activeConversationId, sendingConversationIds } =
    useAppSelector((s) => s.chat);
  const { primaryLanguage } = useAppSelector((s) => s.settings);

  const convo = conversations.find((c) => c.id === activeConversationId);

  const isCurrentSending = activeConversationId
    ? sendingConversationIds.includes(activeConversationId)
    : false;

  useEffect(() => {
    if (!convo || !scrollContainerRef.current) return;

    // Use scrollTo on the container instead of scrollIntoView on an element
    // This prevents the parent page from scrolling down
    scrollContainerRef.current.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [convo, scrollContainerRef]);

  const handleEdit = async (messageIndex: number, editedText: string) => {
    // Edit user message with new text and regenerate response
    if (!convo || !activeConversationId || isCurrentSending) return;

    const userMessage = convo.messages[messageIndex];
    if (!userMessage || userMessage.role !== "user") return;

    try {
      const {
        attachment: userAttachment,
      } = userMessage;
      const userContent = editedText; // Use edited text instead of original
      const optimisticId = generateUUID();

      // Remove this user message and everything after
      dispatch(
        removeMessagesFromIndex({
          conversationId: activeConversationId,
          messageIndex: messageIndex,
        }),
      );

      // Add back the user message (optimistic)
      dispatch(
        addUserMessage({
          id: optimisticId,
          text: userContent,
          attachment: userAttachment,
        }),
      );

      dispatch(addAssistantLoading());

      // Resend the user message - backend will process and return both user and assistant messages
      const promise = dispatch(
        sendMessage({
          conversationId: activeConversationId,
          message: userContent,
          optimisticId: optimisticId,
          language: primaryLanguage,
        }),
      );

      requestManager.register(activeConversationId, promise.abort);

      const result = await promise.unwrap();

      // After successful edit/regeneration, update conversation title
      if (result && activeConversationId) {
        try {
          const titlePrefix = "Updated:";
          const questionPreview = userContent.length > 40 
            ? userContent.substring(0, 40) + "..." 
            : userContent;
          const newTitle = `${titlePrefix} ${questionPreview}`;

          await dispatch(
            updateConversation({
              conversationId: activeConversationId,
              title: newTitle,
            })
          ).unwrap();

          await dispatch(fetchMessages(activeConversationId)).unwrap();
        } catch (updateError) {
          console.error("Failed to update conversation after edit:", updateError);
        }
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (
        error?.message !== "Request cancelled" &&
        error?.message !== "Aborted"
      ) {
        console.error("Failed to edit message:", error);
      }
    } finally {
      if (activeConversationId) {
        requestManager.unregister(activeConversationId);
      }
    }
  };

  const handleRefresh = async (messageIndex: number) => {
    if (!convo || !activeConversationId || isCurrentSending) return;

    // Find the previous user message
    let userMessage = null;
    let userMessageIndex = -1;
    for (let i = messageIndex - 1; i >= 0; i--) {
      if (convo.messages[i].role === "user") {
        userMessage = convo.messages[i];
        userMessageIndex = i;
        break;
      }
    }

    if (!userMessage || userMessageIndex === -1) return;

    try {
      // Capture details before removal
      const {
        content: userContent,
        attachment: userAttachment,
      } = userMessage;
      const optimisticId = generateUUID();

      // 1. Update UI: Remove old User message (and everything after) and add new Optimistic User message
      // This prevents "duplicate" user messages by replacing the old one with a fresh optimistic one
      // that matches the upcoming sendMessage call.
      dispatch(
        removeMessagesFromIndex({
          conversationId: activeConversationId,
          messageIndex: userMessageIndex,
        }),
      );

      // Add back the user message (optimistic) linked to the new flow
      dispatch(
        addUserMessage({
          id: optimisticId,
          text: userContent,
          attachment: userAttachment,
        }),
      );

      dispatch(addAssistantLoading());

      // 2. Resend the user message (backend processes and returns both user and assistant messages)
      // IMPORTANT: Await the sendMessage thunk so it can be aborted by the stop button
      const promise = dispatch(
        sendMessage({
          conversationId: activeConversationId,
          message: userContent,
          optimisticId: optimisticId,
          language: primaryLanguage,
        }),
      );

      requestManager.register(activeConversationId, promise.abort);

      const result = await promise.unwrap();

      // After successful regeneration, update conversation title and refresh list
      if (result && activeConversationId) {
        try {
          // Generate a title based on the user's question
          const titlePrefix = "Updated:";
          const questionPreview = userContent.length > 40 
            ? userContent.substring(0, 40) + "..." 
            : userContent;
          const newTitle = `${titlePrefix} ${questionPreview}`;

          // Update conversation title
          await dispatch(
            updateConversation({
              conversationId: activeConversationId,
              title: newTitle,
            })
          ).unwrap();

          // Refresh conversation list
          await dispatch(fetchMessages(activeConversationId)).unwrap();
        } catch (updateError) {
          console.error("Failed to update conversation after regeneration:", updateError);
        }
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      // Don't log abort errors as they're expected when user clicks stop
      if (
        error?.message !== "Request cancelled" &&
        error?.message !== "Aborted"
      ) {
        console.error("Failed to regenerate response:", error);
      }
    } finally {
      if (activeConversationId) {
        requestManager.unregister(activeConversationId);
      }
    }
  };

  if (!convo) return null;

  return (
    <Stack
      style={{
        maxWidth: "81%",
        margin: "0 auto",
        padding: " 0",
      }}
    >
      {convo.messages.map((msg, index) => (
        <MessageBubble
          key={msg.id}
          {...msg}
          conversation_id={activeConversationId || undefined}
          onRefresh={
            msg.role === "assistant" && !msg.loading
              ? () => handleRefresh(index)
              : undefined
          }
          onEdit={
            msg.role === "user" && !msg.loading
              ? (editedText: string) => handleEdit(index, editedText)
              : undefined
          }
        />
      ))}
    </Stack>
  );
}

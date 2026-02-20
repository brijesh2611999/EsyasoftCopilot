import { Box, LoadingOverlay } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useEffect } from "react";

import HeaderBar from "@/layouts/components/HeaderBar/HeaderBar";
import DraftView from "@/components/chat/views/DraftView";
import ActiveConversationView from "@/components/chat/views/ActiveConversationView";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useParams } from "react-router-dom";
import {
  fetchConversations,
  fetchMessages,
  setActiveConversation,
} from "@/store/slices/chatSlice";

export default function CoPilotPage() {
  const dispatch = useAppDispatch();
  const { conversationId } = useParams();
  const user = useAppSelector((s) => s.auth.user);
  const chatState = useAppSelector((s) => s.chat);
  const { activeConversationId, conversations, isLoadingConversations } = chatState;

  const isMobile = useMediaQuery("(max-width: 768px)");

  // Show hero/welcome screen only when:
  // 1. No conversationId in URL (user is at /chat)
  // 2. AND no active conversation is selected
  // This prevents flashing the welcome screen when loading a specific chat
  const shouldShowHero = !conversationId && !activeConversationId;

  // 1. Load Conversations on Mount
  useEffect(() => {
    if (!user) return;
    dispatch(fetchConversations());
  }, [user, dispatch]);

  // 2. Sync URL -> State (Priority)
  useEffect(() => {
    if (!conversations.length) return;

    if (conversationId) {
      // URL has a conversation ID, sync it to state
      if (activeConversationId !== conversationId) {
        dispatch(setActiveConversation(conversationId));
        dispatch(fetchMessages(conversationId));
      }
    } else {
      // No ID in URL, clear active conversation to show DraftView/Dashboard
      if (activeConversationId !== null) {
        dispatch(setActiveConversation(null));
      }
    }
  }, [conversationId, conversations.length, activeConversationId, dispatch]);

  return (
    <Box
      h="100%"
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zoom: "0.9",
        background: "var(--app-background-secondary)",
        position: "relative",
      }}
    >
      <LoadingOverlay
        visible={isLoadingConversations}
        zIndex={1000}
        overlayProps={{ blur: 2 }}
        loaderProps={{ type: "dots" }}
      />
      {/* HEADER SECTION */}
      <Box
        h={60}
        px="md"
        style={{
          background: "transparent",
          borderBottom: "1px solid var(--app-border)",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
        }}
      >
        <HeaderBar />
      </Box>

      {/* MAIN BODY SECTION */}
      <Box
        style={{
          flex: 1,
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          overflow: "hidden",
          background: "transparent",
        }}
      >
        <Box
          px="xl"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            width: "100%",
            overflowY: "auto",
          }}
        >
          {shouldShowHero ? <DraftView /> : <ActiveConversationView />}
        </Box>
      </Box>
    </Box>
  );
}

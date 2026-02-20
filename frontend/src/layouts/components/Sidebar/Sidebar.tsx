import {
  Stack,
  Button,
  Text,
  Group,
  ActionIcon,
  Collapse,
  Divider,
  ScrollArea,
  Loader,
  Center,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import {
  TbChevronRight,
  TbMenu2,
  TbSearch,
  TbTrash,
  TbEdit,
  TbChevronDown,
} from "react-icons/tb";
import { useState, useMemo } from "react";

import UserMenu from "@/layouts/components/UserMenu/UserMenu";
import { useLayout } from "@/layouts/LayoutContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  deleteConversation,
} from "@/store/slices/chatSlice";
import type { Conversation } from "@/types/chat.types";
import { ChatSearch } from "@/components/chat";

import type { SidebarProps } from "./Sidebar.types";

import { useNavigate } from "react-router-dom";

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { conversations, activeConversationId, isLoadingConversations } = useAppSelector((s) => s.chat);

  const [open, setOpen] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isMobile = useMediaQuery("(max-width: 768px)");
  const { toggleMobile } = useLayout();

  const filteredConversations = useMemo(() => {
    return conversations
      .filter((c: Conversation) => c.title && c.title.trim().length > 0)
      .filter((c: Conversation) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()),
      );
  }, [conversations, searchQuery]);

  return (
    <Stack h="100%" p="sm" gap="xs" bg="body">
      <Group justify={collapsed ? "center" : "space-between"} px="xs" h={40}>
        <ActionIcon
          variant="subtle"
          color="var(--mantine-color-text)"
          radius="md"
          size="lg"
          onClick={() => {
            if (isMobile) {
              toggleMobile();
            } else {
              onToggle(!collapsed);
            }
          }}
        >
          <TbMenu2 size={22} strokeWidth={1.5} />
        </ActionIcon>

        {!collapsed && (
          <ActionIcon
            variant="subtle"
            color={
              isSearching
                ? "var(--mantine-color-brand-filled)"
                : "var(--mantine-color-text)"
            }
            radius="md"
            size="lg"
            onClick={() => setIsSearching(!isSearching)}
          >
            <TbSearch size={22} strokeWidth={1.5} />
          </ActionIcon>
        )}
      </Group>

      {isSearching && !collapsed && (
        <ChatSearch
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onClear={() => {
            setIsSearching(false);
            setSearchQuery("");
          }}
        />
      )}

      <Stack
        align={collapsed ? "center" : "stretch"}
        style={{ flex: 1, overflow: "hidden" }}
        gap="sm"
      >
        {/* ... (rest of the component remains the same, but using filteredConversations) */}
        {collapsed && (
          <ActionIcon
            style={{
              color: "var(--mantine-color-text)",
              justifyContent: "center",
              backgroundColor: "transparent",
            }}
            type="button"
            onClick={() => {
              navigate("/chat");
              if (isMobile) toggleMobile();
            }}
          >
            <TbEdit size={18} />
          </ActionIcon>
        )}

        {!collapsed && (
          <>
            <Button
              type="button"
              leftSection={<TbEdit size={20} style={{ opacity: 0.8 }} />}
              variant="subtle"
              color="gray"
              fullWidth
              justify="flex-start"
              onClick={() => {
                navigate("/chat");
                if (isMobile) toggleMobile();
              }}
              styles={{
                root: {
                  height: 44,
                  padding: "0 16px",
                  fontWeight: 700,
                  fontSize: "15px",
                  color: "var(--mantine-color-text)",
                  "&:hover": {
                    backgroundColor: "rgba(132, 204, 22, 0.08)",
                  },
                },
                section: {
                  marginRight: 16,
                },
              }}
            >
              New Chat
            </Button>

            <Divider />

            <Group
              justify="space-between"
              align="center"
              px="xs"
              mt="xs"
              mb={1}
              onClick={() => setOpen((o) => !o)}
              style={{ cursor: "pointer" }}
            >
              <Text
                size="xs"
                fw={700}
                style={{ letterSpacing: "0.05em" }}
                c="dimmed"
              >
                CHATS
              </Text>

              {open ? (
                <TbChevronDown size={14} />
              ) : (
                <TbChevronRight size={14} />
              )}
            </Group>
          </>
        )}

        {!collapsed && (
          <ScrollArea style={{ flex: 1 }} scrollbarSize={0}>
            <Collapse in={open}>
              <Stack gap={4}>
                {isLoadingConversations ? (
                  <Center py="xl">
                    <Loader size="sm" type="dots" />
                  </Center>
                ) : filteredConversations.length > 0
                  ? filteredConversations.map((c: Conversation) => {
                      const isActive = c.id === activeConversationId;

                      return (
                        <Group
                          key={c.id}
                          wrap="nowrap"
                          align="center"
                          px="xs"
                          py={6}
                          style={{
                            borderRadius: 22,
                            background: isActive
                              ? "var(--mantine-color-brand-light)"
                              : "transparent",
                            border: "none",
                            cursor: "pointer",
                          }}
                          className="chat-item-group"
                          data-active={isActive}
                        >
                          <Button
                            type="button"
                            variant="subtle"
                            radius="md"
                            fullWidth
                            justify="flex-start"
                            onClick={() => {
                              navigate(`/chat/${c.id}`);
                              if (isMobile) toggleMobile();
                            }}
                            styles={{
                              root: {
                                flexGrow: 1,
                                background: "transparent",
                                color: "var(--mantine-color-text)",
                                fontWeight: isActive ? 700 : 500,
                                fontSize: "14px",
                              },
                            }}
                          >
                            {c.title}
                          </Button>

                          <ActionIcon
                            className="delete-chat-btn"
                            type="button"
                            variant="subtle"
                            color="var(--mantine-color-text)"
                            radius="xl"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              const isLastChat = conversations.length === 1;
                              const isActiveChat = c.id === activeConversationId;
                              const chatTitle = c.title;
                              
                              dispatch(deleteConversation(c.id));
                              
                              // Show success notification
                              notifications.show({
                                title: "Chat Deleted",
                                message: `"${chatTitle}" has been deleted successfully`,
                                color: "green",
                                autoClose: 3000,
                              });
                              
                              // Redirect to /chat if deleting the last chat or active chat
                              if (isLastChat || isActiveChat) {
                                navigate("/chat");
                              }
                            }}
                          >
                            <TbTrash size={16} />
                          </ActionIcon>
                        </Group>
                      );
                    })
                  : searchQuery && (
                      <Text size="xs" c="dimmed" ta="center" py="md">
                        No chats found for "{searchQuery}"
                      </Text>
                    )}
              </Stack>
            </Collapse>
          </ScrollArea>
        )}
      </Stack>

      {!collapsed && <Divider />}
      <UserMenu collapsed={collapsed} />
    </Stack>
  );
}

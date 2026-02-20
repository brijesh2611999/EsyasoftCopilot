import { messageApi } from "@/services/api";
import { useAppSelector } from "@/store/hooks";
import {
  ActionIcon,
  Alert,
  Box,
  Group,
  Paper,
  Stack,
  Text,
  Textarea,
  Title,
  Tooltip,
} from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { useMemo, useState } from "react";
import {
  TbAlertCircle,
  TbCheck,
  TbCopy,
  TbCornerDownRight,
  TbDownload,
  TbEdit,
  TbFileDescription,
  TbPlayerStopFilled,
  TbRefresh,
  TbThumbDown,
  TbThumbUp,
  TbVolume,
  TbX,
} from "react-icons/tb";
import FeedbackModal from "./FeedbackModal";

import type { ChartData, DataViewData, TableData } from "@/utils/contentParser";
import { parseMessageContent } from "@/utils/contentParser";
import { ChatChart } from "../ChatChart";
import { ChatDataView } from "../ChatDataView";
import { ChatTable } from "../ChatTable";
import ImageAttachment from "../ImageAttachment/ImageAttachment";

import { notifications } from "@mantine/notifications";
import type { MessageBubbleProps } from "./MessageBubble.types";

const FileCard = ({ name }: { name: string }) => (
  <Paper
    withBorder
    p="sm"
    radius="md"
    mb="sm"
    style={{
      backgroundColor: "#f8fafc",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      maxWidth: "300px",
      cursor: "default",
      transition: "transform 0.2s ease",
    }}
  >
    <Box
      style={{
        width: "40px",
        height: "40px",
        borderRadius: "8px",
        backgroundColor: "#ecfccb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#65a30d",
      }}
    >
      <TbFileDescription size={24} />
    </Box>
    <Box style={{ flex: 1, overflow: "hidden" }}>
      <Text size="sm" fw={600} truncate c="#1e293b">
        {name}
      </Text>
      <Text size="xs" c="dimmed">
        File Attachment
      </Text>
    </Box>
  </Paper>
);

const formatTimestamp = (timestamp?: string | Date): string => {
  if (!timestamp) return "";

  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);

  // Format using Intl.DateTimeFormat for Asia/Kolkata timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const parts = formatter.formatToParts(date);
  const partsMap: Record<string, string> = {};
  parts.forEach(part => {
    partsMap[part.type] = part.value;
  });

  return `${partsMap.day} ${partsMap.month} ${partsMap.year} ${partsMap.hour}:${partsMap.minute}:${partsMap.second} ${partsMap.dayPeriod}`;
};

export default function MessageBubble({
  id,
  role,
  content: text,
  content_type,
  loading,
  attachment,
  attachments,
  onRefresh,
  onEdit,
  created_at,
  conversation_id,
}: MessageBubbleProps) {
  const isUser = role === "user";
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(text);
  const [feedbackModalOpened, setFeedbackModalOpened] = useState(false);
  const [feedbackType, setFeedbackType] = useState<"Good" | "Bad">("Good");
  const activeConversationId = useAppSelector((s) => s.chat.activeConversationId);

  // Parse structured data if assistant
  const content = useMemo(() => {
    return parseMessageContent(text, isUser, content_type);
  }, [text, isUser, content_type]);

  const clipboard = useClipboard({ timeout: 2000 });

  const handleFeedbackClick = (type: "Good" | "Bad") => {
    setFeedbackType(type);
    setFeedbackModalOpened(true);
  };

  const handleFeedbackSubmit = async (feedbackMessage: string, selectedPills: string[]) => {
    if (!id || !activeConversationId) return;

    try {
      const combinedMessage = selectedPills.length > 0
        ? `${selectedPills.join(", ")}${feedbackMessage ? ": " + feedbackMessage : ""}`
        : feedbackMessage;

      await messageApi.submitFeedback({
        conversation_id: conversation_id || activeConversationId,
        message_id: id,
        feedback_type: feedbackType,
        feedback_message: combinedMessage,
      }).then((resp) => {
        if (resp.status === 200) {
          notifications.show({
            title: "Feedback",
            message: "Feedback submitted successfully",
            color: "green",
            autoClose: 3000,
          });
        }
      });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const getCopyableText = () => {
    const attachmentRegex =
      /\[(?:Extracted from|Uploaded File|Attached):?\s*(.*?)\]:?/g;
    return content.text.replace(attachmentRegex, "").trim();
  };

  const [playing, setPlaying] = useState(false);

  const handleSpeak = () => {
    if (playing) {
      // Stop currently playing speech
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }

    try {
      // Use browser's built-in Speech Synthesis API
      const utterance = new SpeechSynthesisUtterance(content.text);

      // Set language if available
      const language = content.extras?.language || "en-US";
      utterance.lang = language;

      // Set voice properties
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        setPlaying(true);
      };

      utterance.onend = () => {
        setPlaying(false);
      };

      utterance.onerror = () => {
        setPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Speech synthesis failed:", error);
      setPlaying(false);
    }
  };

  const handleDownload = () => {
    const textToDownload = getCopyableText();
    const blob = new Blob([textToDownload], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `message-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Paper
        shadow="xs"
        p="md"
        my="md"
        radius="lg"
        style={{
          alignSelf: "flex-start",
          maxWidth: "80%",
          background: "transparent",
          border: "none",
          display: "flex",
          gap: "12px",
          marginTop: 20,
          alignItems: "flex-start",
        }}
      >
        <Box
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            marginTop: 4,
            flexShrink: 0,
            background: "linear-gradient(135deg, #4ade80 0%, #ece019 100%)",
          }}
        />
        <Box
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            paddingTop: 4,
          }}
        >
          <style>
            {`
              @keyframes bounce {
                0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
                40% { transform: translateY(-8px); opacity: 1; }
              }
            `}
          </style>
          {[0, 1, 2].map((i) => (
            <Box
              key={i}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #4ade80 0%, #ece019 100%)",
                animation: `bounce 1.4s infinite ease-in-out`,
                animationDelay: `${i * 0.16}s`,
              }}
            />
          ))}
          <Text
            size="sm"
            c="dimmed"
            ml="xs"
            style={{
              fontWeight: 500,
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            }}
          >
            Thinking...
          </Text>
        </Box>
      </Paper>
    );
  }

  // Handle error messages
  const isError =
    content.type === "error" || content.text.toLowerCase().includes("error");

  return (
    <Box
      style={{
        alignSelf: isUser ? "flex-end" : "flex-start",
        maxWidth: "80%",
        width: isUser ? "fit-content" : "100%",
        marginTop: 20,
      }}
    >
      <Paper
        shadow="xs"
        p="md"
        radius="lg"
        withBorder={!isUser}
        style={{
          width: isUser && !isEditing ? "fit-content" : "100%",
          marginLeft: isUser ? "auto" : 0,
          background: isUser
            ? "#ffffff"
            : isError
              ? "var(--mantine-color-red-light)"
              : "transparent",
          color: isUser ? "#334155" : "inherit",
          border: isUser ? "1px solid rgba(0,0,0,0.05)" : "none",
          transition: "none",
          boxShadow: isUser ? "0 4px 6px -1px rgba(0, 0, 0, 0.05)" : "none",
          animation: "slideUp 0.3s ease-out",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          overflowWrap: "break-word",
          wordBreak: "break-word",
          position: "relative",
        }}
      >
        <Box style={{ display: "flex", gap: "12px", alignItems: "flex-start", width: "100%" }}>
          {!isUser && (
            <Box
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                marginTop: 4,
                flexShrink: 0,
                background: "linear-gradient(135deg, #4ade80 0%, #ece019 100%)",
              }}
            />
          )}
          <Box style={{ flex: 1, minWidth: 0, width: "100%" }}>
            {!isUser && content.extras?.title && (
              <Title order={4} mb="xs" c="#1e293b" style={{ fontWeight: 600 }}>
                {content.extras.title}
              </Title>
            )}

            {isError && !isUser ? (
              <Alert
                icon={<TbAlertCircle size={16} />}
                color="red"
                variant="light"
                styles={{ root: { padding: "8px 12px" } }}
              >
                <Text size="md" style={{ whiteSpace: "pre-wrap" }}>
                  {content.text}
                </Text>
              </Alert>
            ) : (
              <Box>
                {/* Display explicit attachment if present */}
                {attachment && <FileCard name={attachment.name} />}

                {/* Display image attachments */}
                {attachments && attachments.length > 0 && (
                  <Box
                    mb="md"
                    style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}
                  >
                    {attachments.map((att) => (
                      <ImageAttachment
                        key={att.id}
                        id={att.id}
                        fileName={att.file_name}
                        fileSize={att.file_size}
                        thumbnailPath={att.thumbnail_path}
                        storagePath={att.storage_path}
                        uploading={att.uploading}
                        error={att.error}
                      />
                    ))}
                  </Box>
                )}

                {(() => {
                  // Handle blocks format (Standard format for assistant)
                  if (content.type === "blocks" && content.blocks) {
                    return (
                      <Stack gap="md">
                        {content.blocks.map((block, index) => {
                          switch (block.type) {
                            case "text":
                              return (
                                <Text
                                  key={index}
                                  size="lg"
                                  style={{
                                    whiteSpace: "pre-wrap",
                                    lineHeight: 1.6,
                                    fontWeight: 500,
                                  }}
                                >
                                  {block.content}
                                </Text>
                              );
                            case "table":
                              return (
                                <ChatTable
                                  key={index}
                                  data={block.data as TableData}
                                />
                              );
                            case "chart":
                              return (
                                <ChatChart
                                  key={index}
                                  data={block.data as ChartData}
                                />
                              );
                            case "data_view":
                              return (
                                <ChatDataView
                                  key={index}
                                  data={block.data as DataViewData}
                                />
                              );
                            default:
                              return null;
                          }
                        })}
                      </Stack>
                    );
                  }

                  // Handle plain text (Default for user or fallback)
                  // Handle mixed text with attachments if present in raw text
                  const attachmentRegex =
                    /\[(?:Extracted from|Uploaded File|Attached):?\s*(.*?)\]:?/g;
                  const match = attachmentRegex.exec(content.text);
                  if (match) {
                    const fileName = match[1];
                    const cleanText = content.text
                      .replace(attachmentRegex, "")
                      .trim();
                    return (
                      <>
                        {!attachment && <FileCard name={fileName} />}
                        {cleanText && (
                          <Text
                            size="lg"
                            style={{
                              whiteSpace: "pre-wrap",
                              lineHeight: 1.6,
                              fontWeight: 500,
                            }}
                          >
                            {cleanText}
                          </Text>
                        )}
                      </>
                    );
                  }

                  return (
                    <Text
                      size="lg"
                      style={{
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.6,
                        fontWeight: 500,
                        wordBreak: "break-word",
                      }}
                    >
                      {content.text}
                    </Text>
                  );
                })()}

                {/* Inline edit mode for user messages */}
                {isUser && isEditing && (
                  <Box mt="sm">
                    <Textarea
                      value={editedText}
                      onChange={(e) => setEditedText(e.currentTarget.value)}
                      autosize
                      minRows={2}
                      maxRows={10}
                      styles={{
                        input: {
                          fontSize: "16px",
                          lineHeight: 1.6,
                        },
                      }}
                    />
                    <Group gap="sm" mt="sm" justify="flex-end">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="sm"
                        onClick={() => {
                          setIsEditing(false);
                          setEditedText(text);
                        }}
                      >
                        <TbX size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="filled"
                        color="green"
                        size="sm"
                        onClick={() => {
                          if (onEdit && editedText.trim() !== text.trim()) {
                            onEdit(editedText.trim());
                          }
                          setIsEditing(false);
                        }}
                        disabled={!editedText.trim()}
                      >
                        <TbCheck size={16} />
                      </ActionIcon>
                    </Group>
                  </Box>
                )}


                {!isUser && (
                  <Box mt="md">
                    {/* Related Section */}
                    {content.extras?.related &&
                      content.extras.related.length > 0 && (
                        <Box mb="md">
                          <Text fw={600} size="md" mb="xs" c="#334155">
                            Related
                          </Text>
                          <Stack>
                            {content.extras.related.map(
                              (link: string, i: number) => (
                                <Group
                                  key={i}
                                  gap="xs"
                                  style={{ cursor: "pointer" }}
                                >
                                  <TbCornerDownRight size={14} color="#84cc16" />
                                  <Text
                                    size="md"
                                    c="#65a30d"
                                    style={{
                                      "&:hover": { textDecoration: "underline" },
                                    }}
                                  >
                                    {link}
                                  </Text>
                                </Group>
                              ),
                            )}
                          </Stack>
                        </Box>
                      )}

                    {/* Assistant message: Timestamp (left) and Action Icons (right) in same row */}
                    <Group justify="space-between" align="center" style={{ width: "100%" }}>
                      <Text size="xs" c="dimmed">
                        {created_at ? formatTimestamp(created_at) : ""}
                      </Text>
                      <Group gap="sm">
                        <Tooltip label="Download message">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            onClick={handleDownload}
                          >
                            <TbDownload size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip
                          label={clipboard.copied ? "Copied!" : "Copy to clipboard"}
                        >
                          <ActionIcon
                            variant="subtle"
                            color={clipboard.copied ? "green" : "gray"}
                            size="sm"
                            onClick={() => clipboard.copy(getCopyableText())}
                          >
                            {clipboard.copied ? (
                              <TbCheck size={16} />
                            ) : (
                              <TbCopy size={16} />
                            )}
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Regenerate response">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            onClick={onRefresh}
                            disabled={!onRefresh}
                          >
                            <TbRefresh size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label={playing ? "Stop reading" : "Read message"}>
                          <ActionIcon
                            variant="subtle"
                            color={playing ? "red" : "gray"}
                            size="sm"
                            onClick={handleSpeak}
                          >
                            {playing ? (
                              <TbPlayerStopFilled size={16} />
                            ) : (
                              <TbVolume size={16} />
                            )}
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Like this response">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            onClick={() => handleFeedbackClick("Good")}
                          >
                            <TbThumbUp size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Dislike this response">
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            onClick={() => handleFeedbackClick("Bad")}
                          >
                            <TbThumbDown size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Group>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Paper>

      {/* User message: Timestamp (left) and Actions (right) outside bubble */}
      {isUser && !isEditing && (
        <Group justify="space-between" align="center" mt="xs" style={{ width: "100%" }}>
          <Text size="xs" c="dimmed">
            {created_at ? formatTimestamp(created_at) : ""}
          </Text>
          <Group gap="xs">
            <Tooltip label="Copy to clipboard">
              <ActionIcon
                variant="subtle"
                color={clipboard.copied ? "green" : "gray"}
                size="sm"
                onClick={() => clipboard.copy(getCopyableText())}
              >
                {clipboard.copied ? (
                  <TbCheck size={16} />
                ) : (
                  <TbCopy size={16} />
                )}
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Edit message">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                onClick={() => {
                  setIsEditing(true);
                  setEditedText(content.text);
                }}
              >
                <TbEdit size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      )}

      {/* Feedback Modal */}
      <FeedbackModal
        opened={feedbackModalOpened}
        onClose={() => setFeedbackModalOpened(false)}
        feedbackType={feedbackType}
        onSubmit={handleFeedbackSubmit}
      />
    </Box>
  );
}

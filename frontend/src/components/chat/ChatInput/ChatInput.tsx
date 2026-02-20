import {
  Textarea,
  Tooltip,
  ActionIcon,
  Paper,
  Box,
  Text,
  Image,
  Group,
} from "@mantine/core";
import {
  TbPlayerStopFilled,
  TbMicrophone,
  TbPaperclip,
  TbX,
  TbCheck,
  TbArrowUpRight,
  TbSearch,
} from "react-icons/tb";
import { BsSoundwave } from "react-icons/bs";
import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { MAX_CONVERSATION_TITLE_LENGTH } from "@/config/constants";
import { generateUUID } from "@/utils/uuid";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  sendMessage,
  addUserMessage,
  createConversation,
  addAssistantLoading,
  setActiveConversation,
  stopMessage,
  fetchConversations,
  fetchMessages,
} from "@/store/slices/chatSlice";
import { audioManager } from "@/utils/audioManager";

interface ChatInputProps {
  isHeroMode?: boolean;
}

import { requestManager } from "@/utils/requestManager";
import styles from "./ChatInput.module.css";

const activeRequests = requestManager;

const DEFAULT_SUGGESTIONS = [
  "Top 5 circles with highest consumption",
  "Day Wise Consumption for month of January 2025 for Nashik Zone?",
  "Month-wise Consumption for the year 2025 in Nashik zone?",
  "Highest consumption month for the year 2025 in the Nashik zone",
  "Which circle has the highest peak load demand?"
];

const DEFAULT_CONSUMER_SUGGESTIONS = [
  "Compare 11 June 2025 data with 11 July 2025 data",
  "Compare my consumption of June and July month in 2025",
];

export default function ChatInput({ isHeroMode = false }: ChatInputProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  // const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);

  const pendingThunkRef = useRef<{ abort: () => void } | null>(null);

  const { activeConversationId, draftMessageMode, sendingConversationIds } =
    useAppSelector((s) => s.chat);
  
  const { user } = useAppSelector((s) => s.auth);

  const isCurrentSending = activeConversationId
    ? sendingConversationIds.includes(activeConversationId)
    : false;

  const [baseValue, setBaseValue] = useState("");
  const { primaryLanguage, speechRecognitionMethod } = useAppSelector(
    (s) => s.settings,
  );

  const {
    isRecording,
    isLoading: isTranscribing,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useVoiceRecorder(
    ({ text, language }) => {
      console.log(
        `[ChatInput] 🎤 Transcription completed: ${text.length} characters (Lang: ${language || primaryLanguage})`,
      );
      const newValue = baseValue ? `${baseValue.trim()} ${text}` : text;
      setValue(newValue);
      inputRef.current?.focus();
    },
    (interimText) => {
      const newValue = baseValue
        ? `${baseValue.trim()} ${interimText}`
        : interimText;
      setValue(newValue);
    },
    speechRecognitionMethod,
    primaryLanguage,
  );

  const suggestions = useMemo(() => {
    const roleName = user?.RoleName?.toLowerCase();
    return roleName === "consumer" ? DEFAULT_CONSUMER_SUGGESTIONS : DEFAULT_SUGGESTIONS;
  }, [user?.RoleName]);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);

  useEffect(() => {
    if (
      isFocused &&
      value.trim().length >= 0 &&
      !isCurrentSending &&
      !isRecording &&
      !suggestionsDismissed
    ) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [isFocused, value, isCurrentSending, isRecording, suggestionsDismissed]);

  const handleSuggestionClick = (suggestion: string) => {
    setShowSuggestions(false);
    handleSend(suggestion);
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      cancelRecording();
    } else {
      setBaseValue(value);
      startRecording();
    }
  };

  const handleStop = () => {
    if (!isCurrentSending) return;

    // Stop any playing TTS audio
    audioManager.stopAudio();

    if (activeConversationId) {
      if (activeConversationId) {
        activeRequests.abort(activeConversationId);
      }
    }

    if (pendingThunkRef.current) {
      pendingThunkRef.current.abort();
      pendingThunkRef.current = null;
    }

    if (activeConversationId) {
      dispatch(stopMessage(activeConversationId));
    }
  };

  const handleSend = async (overrideMessage?: string) => {
    if (isCurrentSending) {
      handleStop();
      return;
    }

    if (isRecording) {
      stopRecording();
    }

    const messageContent =
      overrideMessage !== undefined ? overrideMessage.trim() : value.trim();
    if (!messageContent && selectedFiles.length === 0) return;

    const filesToUpload = [...selectedFiles];

    setValue("");
    setSelectedFiles([]);
    previewUrls.forEach(URL.revokeObjectURL);
    setPreviewUrls([]);
    setSuggestionsDismissed(true);

    let targetConvoId = activeConversationId;

    try {
      if (draftMessageMode) {
        const derivedTitle =
          messageContent.trim() ||
          (filesToUpload.length > 0 ? `Image: ${filesToUpload[0].name}` : "") ||
          "New Chat";

        const convo = await dispatch(
          createConversation(
            derivedTitle.slice(0, MAX_CONVERSATION_TITLE_LENGTH),
          ),
        ).unwrap();
        if (convo.id) {
          dispatch(setActiveConversation(convo.id));
          targetConvoId = convo.id;
          // Navigate to the conversation URL
          navigate(`/chat/${convo.id}`);
          // Refresh conversation list to show the new conversation in sidebar
          dispatch(fetchConversations());
          // Small delay to ensure ChatWindow mounts before adding messages
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }

      if (targetConvoId) {
        const optimisticId = generateUUID();

        // Add user message with optimistic attachments
        const optimisticAttachments = filesToUpload.map((file, index) => ({
          id: generateUUID(),
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          thumbnail_path: previewUrls[index] || "", // Use the blob URL if available
          storage_path: previewUrls[index] || "",
          uploading: true,
        }));

        dispatch(
          addUserMessage({
            id: optimisticId,
            text: messageContent,
            attachments: optimisticAttachments,
          }),
        );
        dispatch(addAssistantLoading());

        const promise = dispatch(
          sendMessage({
            conversationId: targetConvoId,
            message: messageContent,
            optimisticId,
            language: primaryLanguage,
            files: filesToUpload,
          }),
        );

        pendingThunkRef.current = promise;
        activeRequests.register(targetConvoId, promise.abort);

        await promise.unwrap();
        
        // Always refresh messages to get complete data including attachments from backend
        await dispatch(fetchMessages(targetConvoId));
      }
    } catch (err) {
      if (err && typeof err === "object" && "name" in err) {
        const error = err as { name: string; message?: string };
        if (
          error.name !== "AbortError" &&
          error.message !== "Aborted" &&
          error.message !== "Request cancelled"
        ) {
          console.error("Failed to send message:", err);
        }
      } else {
        console.error("Failed to send message:", err);
      }
    } finally {
      pendingThunkRef.current = null;
      if (targetConvoId) {
        activeRequests.unregister(targetConvoId);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    // Validate files
    const validFiles = files.filter((file) => {
      const isImage = file.type.startsWith("image/");
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB max
      return isImage && isValidSize;
    });

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);

      // Create preview URLs
      const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <Paper
      shadow={isHeroMode ? "sm" : "xs"}
      p="md"
      mt="md"
      radius="lg"
      className={isCurrentSending ? styles.inputContainerLoading : ""}
      style={{
        maxWidth: 900,
        margin: "0 auto",
        width: "100%",
        backgroundColor: "var(--app-surface)",
        border: isCurrentSending ? "2px solid transparent" : "1px solid rgba(132, 204, 22, 0.4)",
        position: "relative",
        transition: "250ms cubic-bezier(0.4, 0, 0.2, 1)",
        minHeight: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ flex: 1, display: "flex", flexDirection: "column" }}
      >
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFileChange}
          accept="image/*"
          multiple
        />

        {selectedFiles.length > 0 && (
          <Box
            mb="xs"
            style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
          >
            {selectedFiles.map((file, index) => (
              <Box
                key={index}
                style={{
                  position: "relative",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "1px solid var(--app-border)",
                }}
              >
                <Image
                  src={previewUrls[index]}
                  alt={file.name}
                  width={80}
                  height={80}
                  fit="cover"
                />
                <ActionIcon
                  size="xs"
                  variant="filled"
                  color="dark"
                  onClick={() => removeFile(index)}
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                  }}
                >
                  <TbX size={12} />
                </ActionIcon>
              </Box>
            ))}
          </Box>
        )}

        {/* Single Row: Textarea + Action Buttons */}
        <Group gap="xs" align="center" wrap="nowrap" style={{ width: "100%" }}>
          <Box style={{ flex: 1, display: "flex" }}>
            <Textarea
              ref={inputRef}
              value={value}
              onChange={(e) => {
                const newVal = e.currentTarget.value;
                setValue(newVal);
                if (newVal === "") {
                  // No need to reset global language
                }
                if (suggestionsDismissed) setSuggestionsDismissed(false);
              }}
              placeholder={
                isRecording
                  ? "LISTENING"
                  : isHeroMode
                    ? "𝗔𝗦𝗞 𝗔𝗡𝗬𝗧𝗛𝗜𝗡𝗚. TYPE @ FOR MENTIONS AND / FOR SHORTCUTS"
                    : isCurrentSending
                      ? "Waiting for response..."
                      : "𝗔𝗦𝗞 𝗔𝗡𝗬𝗧𝗛𝗜𝗡𝗚. TYPE @ FOR MENTIONS AND / FOR SHORTCUTS"
              }
              autosize
              minRows={1}
              maxRows={4}
              variant="unstyled"
              disabled={isCurrentSending}
              style={{ flex: 1, marginTop: 0 }}
              styles={{
                input: {
                  padding: "12px 8px",
                  fontSize: "14px",
                  lineHeight: 1.4,
                  color: "var(--mantine-color-text)",
                  backgroundColor: "transparent",
                  "&:disabled": {
                    backgroundColor: "transparent",
                    color: "var(--mantine-color-text)",
                    opacity: 1,
                    cursor: "not-allowed",
                  },
                },
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              onFocus={() => {
                setIsFocused(true);
                setSuggestionsDismissed(false);
              }}
              onBlur={() => {
                // Delay slightly to allow click event on suggestions to fire first
                setTimeout(() => setIsFocused(false), 200);
              }}
              onClick={(e) => {
                // Prevent getSelection errors by ensuring document is available
                if (typeof document !== 'undefined' && typeof document.getSelection === 'function') {
                  e.currentTarget.focus();
                }
              }}
            />
          </Box>

          {/* Action Buttons in Same Row */}
          <Group gap="xs" wrap="nowrap">
            {!isRecording && (
              <>
                <Tooltip label="Attach file">
                  <ActionIcon
                    variant="subtle"
                    style={{ color: "var(--mantine-color-text)" }}
                    radius="xl"
                    size="md"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCurrentSending}
                  >
                    <TbPaperclip size={18} />
                  </ActionIcon>
                </Tooltip>

                <Tooltip
                  label={isRecording ? "Stop recording" : "Record voice"}
                >
                  <ActionIcon
                    onClick={handleToggleRecording}
                    style={{
                      color: isRecording ? "red" : "var(--mantine-color-text)",
                      transition: "250ms cubic-bezier(0.4, 0, 0.2, 1)",
                      transform: isRecording ? "scale(1.1)" : "scale(1)",
                    }}
                    variant={isRecording ? "filled" : "subtle"}
                    radius="xl"
                    size="md"
                    disabled={isCurrentSending || isTranscribing}
                    loading={isTranscribing}
                  >
                    <TbMicrophone size={18} />
                  </ActionIcon>
                </Tooltip>
              </>
            )}

            {isRecording && (
              <ActionIcon
                onClick={handleToggleRecording}
                variant="filled"
                color="gray.2"
                radius="md"
                size="lg"
                style={{
                  backgroundColor: "var(--mantine-color-gray-2)",
                  color: "var(--mantine-color-text)",
                }}
              >
                <TbPlayerStopFilled stroke="1.5" size={18} />
              </ActionIcon>
            )}

            <Tooltip
              label={
                isCurrentSending
                  ? "Stop generating"
                  : isRecording
                    ? "Finish recording"
                    : "Send message"
              }
            >
              <ActionIcon
                onClick={() => handleSend()}
                color={
                  isCurrentSending ? "red" : isRecording ? "green" : "black"
                }
                variant="filled"
                radius="md"
                size="lg"
                disabled={
                  !isCurrentSending &&
                  !isRecording &&
                  !value.trim() &&
                  selectedFiles.length === 0
                }
                style={{
                  transition: "250ms cubic-bezier(0.4, 0, 0.2, 1)",
                  boxShadow:
                    !isCurrentSending &&
                    (value.trim() || isRecording || selectedFiles.length > 0)
                      ? "0 4px 12px rgba(0, 0, 0, 0.1)"
                      : "none",
                }}
              >
                {isCurrentSending ? (
                  <TbPlayerStopFilled size={18} />
                ) : isRecording ? (
                  <TbCheck size={20} />
                ) : (
                  <BsSoundwave color="white" size={18} />
                )}
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        {showSuggestions && (
          <Box
            style={{
              borderTop: "1px solid var(--app-border)",
              paddingTop: "12px",
              marginTop: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              maxHeight: "140px", // Adjust height to show ~3 items
              overflowY: "auto",
              paddingRight: "4px", // Space for scrollbar
            }}
          >
            {suggestions.map((suggestion, index) => (
              <Box
                key={index}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSuggestionClick(suggestion);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  transition: "background-color 0.2s ease",
                  backgroundColor: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "var(--app-surface-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <Group gap="sm">
                  <TbSearch />
                  <Text size="sm" c="dimmed">
                    {suggestion}
                  </Text>
                </Group>
                <TbArrowUpRight />
              </Box>
            ))}
          </Box>
        )}
      </form>
    </Paper>
  );
}

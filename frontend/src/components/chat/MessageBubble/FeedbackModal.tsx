import { Modal, Text, Group, Button, Textarea, Box } from "@mantine/core";
import { useState } from "react";

interface FeedbackModalProps {
  opened: boolean;
  onClose: () => void;
  feedbackType: "Good" | "Bad";
  onSubmit: (feedbackMessage: string, selectedPills: string[]) => void;
}

const GOOD_FEEDBACK_OPTIONS = [
  "Accurate information",
  "Clear explanation",
  "Helpful response",
  "Well formatted",
  "Complete answer",
  "Other",
];

const BAD_FEEDBACK_OPTIONS = [
  "Incorrect or incomplete",
  "Not what I asked for",
  "Slow or buggy",
  "Style or tone",
  "Safety or legal concern",
  "Other",
];

export default function FeedbackModal({
  opened,
  onClose,
  feedbackType,
  onSubmit,
}: FeedbackModalProps) {
  const [selectedPills, setSelectedPills] = useState<string[]>([]);
  const [feedbackText, setFeedbackText] = useState("");

  const options = feedbackType === "Good" ? GOOD_FEEDBACK_OPTIONS : BAD_FEEDBACK_OPTIONS;

  const handlePillClick = (pill: string) => {
    setSelectedPills((prev) =>
      prev.includes(pill) ? prev.filter((p) => p !== pill) : [...prev, pill]
    );
  };

  const handleSubmit = () => {
    onSubmit(feedbackText, selectedPills);
    setSelectedPills([]);
    setFeedbackText("");
    onClose();
  };

  const handleClose = () => {
    setSelectedPills([]);
    setFeedbackText("");
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={<Text fw={600} size="lg">Share feedback</Text>}
      size="lg"
      centered
    >
      <Box>
        {/* Quick action pills */}
        <Group gap="sm" mb="sm">
          {options.map((option) => (
            <Button
              key={option}
              variant={selectedPills.includes(option) ? "filled" : "outline"}
              size="xs"
              radius="xl"
              onClick={() => handlePillClick(option)}
            >
              {option}
            </Button>
          ))}
        </Group>

        {/* Feedback text input */}
        <Textarea
          placeholder="Share details (optional)"
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          minRows={3}
          mt="md"
        />

        {/* Info text */}
        <Box
          mb="lg"
          py="md"
        >
          <Text size="sm">
            Your conversation will be included with your feedback to help improve our AI assistant.
          </Text>
        </Box>

        {/* Submit button */}
        <Group justify="flex-end">
          <Button
            onClick={handleSubmit}
            color="lime"
            size="md"
            disabled={selectedPills.length === 0 && !feedbackText.trim()}
          >
            Submit
          </Button>
        </Group>
      </Box>
    </Modal>
  );
}

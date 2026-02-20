import { Box, Image, Text, Paper, Loader, Modal } from "@mantine/core";
import { useState } from "react";
import { TbPhoto, TbAlertCircle } from "react-icons/tb";

// Image URL without port for serving static files
const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_URL || "http://10.119.1.66";

interface ImageAttachmentProps {
  id: string;
  fileName: string;
  fileSize: number;
  thumbnailPath: string;
  storagePath: string;
  uploading?: boolean;
  error?: string;
}

export default function ImageAttachment({
  fileName,
  fileSize,
  storagePath,
  uploading,
  error,
}: ImageAttachmentProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Construct full image URLs
  const getImageUrl = (path: string) => {
    if (!path) return "";
    
    console.log("[ImageAttachment] Original path:", path);
    
    // If path already has http/https, use as is
    if (path.startsWith("http://") || path.startsWith("https://")) {
      console.log("[ImageAttachment] Using path as-is (already has protocol):", path);
      return path;
    }
    
    // Remove server-side path prefix if present
    // Example: /home/ubuntu/Projects/esya_dynamic_api/uploadedImages/... -> /uploadedImages/...
    const serverPathPrefix = "/home/ubuntu/Projects/esya_dynamic_api";
    let cleanPath = path;
    
    if (path.startsWith(serverPathPrefix)) {
      cleanPath = path.substring(serverPathPrefix.length);
      console.log("[ImageAttachment] Stripped server path, clean path:", cleanPath);
    }
    
    // Ensure path starts with /
    if (!cleanPath.startsWith("/")) {
      cleanPath = `/${cleanPath}`;
    }
    
    // Use IMAGE_BASE_URL (without port) for images
    const finalUrl = `${IMAGE_BASE_URL}${cleanPath}`;
    console.log("[ImageAttachment] Final URL:", finalUrl);
    return finalUrl;
  };

  const storageUrl = getImageUrl(storagePath);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (uploading) {
    return (
      <Paper
        withBorder
        p="md"
        radius="md"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "12px",
          backgroundColor: "#f8fafc",
          maxWidth: "250px",
        }}
      >
        <Loader size="sm" color="lime" />
        <Box>
          <Text size="sm" fw={500} truncate>
            {fileName}
          </Text>
          <Text size="xs" c="dimmed">
            Uploading...
          </Text>
        </Box>
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper
        withBorder
        p="md"
        radius="md"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "12px",
          backgroundColor: "#fef2f2",
          borderColor: "#fca5a5",
          maxWidth: "250px",
        }}
      >
        <TbAlertCircle size={24} color="#dc2626" />
        <Box>
          <Text size="sm" fw={500} c="red" truncate>
            {fileName}
          </Text>
          <Text size="xs" c="red.6">
            {error}
          </Text>
        </Box>
      </Paper>
    );
  }

  return (
    <>
      <Box
        onClick={() => setModalOpen(true)}
        style={{
          cursor: "pointer",
          display: "inline-block",
          position: "relative",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid rgba(0,0,0,0.1)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          maxWidth: "300px",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.02)";
          e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.1)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {!imageError && storageUrl ? (
          <Image
            src={storageUrl}
            alt={fileName}
            fit="cover"
            style={{
              maxHeight: "200px",
              width: "auto",
              display: "block",
            }}
            onError={(e) => {
              console.error("[ImageAttachment] Image failed to load:", storageUrl);
              console.error("[ImageAttachment] Error event:", e);
              setImageError(true);
            }}
          />
        ) : (
          <Paper
            p="xl"
            style={{
              backgroundColor: "#f1f5f9",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              minHeight: "150px",
              minWidth: "200px",
            }}
          >
            <Box
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "12px",
                backgroundColor: "#e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TbPhoto size={40} color="#64748b" />
            </Box>
            <Text size="sm" c="dimmed" ta="center" fw={500}>
              {fileName}
            </Text>
            <Text size="xs" c="dimmed" ta="center">
              Image preview unavailable
            </Text>
          </Paper>
        )}
        <Box
          p="xs"
          style={{
            background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)",
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
          }}
        >
          <Text size="xs" c="white" fw={500} truncate>
            {fileName}
          </Text>
          <Text size="xs" c="white" opacity={0.8}>
            {formatFileSize(fileSize)}
          </Text>
        </Box>
      </Box>

      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        size="auto"
        centered
        title="Image Preview"
        padding="md"
        withCloseButton
        overlayProps={{
          backgroundOpacity: 0.75,
          blur: 3,
        }}
        styles={{
          body: { 
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          },
          content: {
            maxWidth: "95vw",
            maxHeight: "95vh",
          },
          header: {
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          },
          close: {
            color: "#000",
            "&:hover": {
              backgroundColor: "rgba(255,255,255,0.1)",
            },
          },
        }}
      >
        {storageUrl ? (
          <Box
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "200px",
            }}
          >
            <Image
              src={storageUrl}
              alt={fileName}
              fit="contain"
              style={{ 
                maxHeight: "85vh",
                maxWidth: "90vw",
                objectFit: "contain",
              }}
              onError={() => {
                console.error("[ImageAttachment] Modal image failed to load:", storageUrl);
              }}
            />
          </Box>
        ) : (
          <Box p="xl" style={{ textAlign: "center", color: "#fff" }}>
            <TbPhoto size={64} color="#94a3b8" />
            <Text mt="md" c="dimmed">
              Image not available
            </Text>
          </Box>
        )}
      </Modal>
    </>
  );
}

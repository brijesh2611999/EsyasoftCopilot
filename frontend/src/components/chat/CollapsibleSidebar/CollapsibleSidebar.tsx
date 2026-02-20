import { ActionIcon, Box, Stack, Text, Tooltip, UnstyledButton } from "@mantine/core";
import { useState } from "react";
import { IconType } from "react-icons";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";

interface SidebarItem {
  title: string;
  description: string;
  icon: IconType;
  onClick: () => void;
}

interface CollapsibleSidebarProps {
  items: SidebarItem[];
  title?: string;
  initialCollapsed?: boolean;
}

export default function CollapsibleSidebar({ items, title = "Quick Access Categories", initialCollapsed = false }: CollapsibleSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

  return (
    <Box
      style={{
        width: isCollapsed ? "60px" : "280px",
        height: "100vh",
        background: "rgba(255,255,255,0.3)",
        borderLeft: "1px solid var(--app-border)",
        transition: "width 0.3s ease",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        padding: 0
      }}
    >
      {/* Toggle Button */}
      <Box
        style={{
          position: "absolute",
          left: "-12px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 10,
        }}
      >
        <ActionIcon
          onClick={() => setIsCollapsed(!isCollapsed)}
          size="sm"
          radius="xl"
          variant="filled"
          style={{
            backgroundColor: "var(--app-accent-primary)",
            color: "white",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          }}
        >
          {isCollapsed ? <TbChevronLeft size={16} /> : <TbChevronRight size={16} />}
        </ActionIcon>
      </Box>

      {/* Header */}
      {!isCollapsed && (
        <Box p="md" style={{ borderBottom: "1px solid var(--app-border)" }}>
          <Text fw={600} size="sm" c="var(--app-text-primary)">
            {title}
          </Text>
        </Box>
      )}

      {/* Items List */}
      <Box
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          padding: isCollapsed ? "8px 4px" : "12px",
        }}
      >
        <Stack gap={isCollapsed ? "xs" : "sm"}>
          {items.map((item) => (
            <Tooltip
              key={item.title}
              label={isCollapsed ? item.title : ""}
              position="left"
              disabled={!isCollapsed}
            >
              <UnstyledButton
                onClick={item.onClick}
                style={{
                  width: "100%",
                  padding: isCollapsed ? "12px 8px" : "12px",
                  borderRadius: "8px",
                  backgroundColor: "transparent",
                  transition: "all 0.2s ease",
                  border: "1px solid transparent",
                  borderBottom: "1px solid var(--app-border)",
                  display: "flex",
                  flexDirection: isCollapsed ? "column" : "row",
                  alignItems: isCollapsed ? "center" : "flex-start",
                  gap: isCollapsed ? "4px" : "12px",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--app-surface-hover)";
                  e.currentTarget.style.borderColor = "var(--app-border-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.borderColor = "transparent";
                  e.currentTarget.style.borderBottom = "1px solid var(--app-border)";
                }}
              >
                {/* Icon */}
                <Box
                  style={{
                    minWidth: isCollapsed ? "auto" : "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--app-accent-primary)",
                  }}
                >
                  <item.icon size={20} />
                </Box>

                {/* Text Content */}
                {!isCollapsed && (
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      fw={600}
                      size="sm"
                      lineClamp={1}
                      c="var(--app-text-primary)"
                      mb={2}
                    >
                      {item.title}
                    </Text>
                    <Text
                      size="xs"
                      lineClamp={2}
                      c="var(--app-text-secondary)"
                      style={{ lineHeight: 1.4 }}
                    >
                      {item.description}
                    </Text>
                  </Box>
                )}
              </UnstyledButton>
            </Tooltip>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}

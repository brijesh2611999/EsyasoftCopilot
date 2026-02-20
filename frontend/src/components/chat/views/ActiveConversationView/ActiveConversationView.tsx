import { Box } from "@mantine/core";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import ChatWindow from "@/components/chat/ChatWindow";
import ChatInput from "@/components/chat/ChatInput/ChatInput";
import { CollapsibleSidebar } from "@/components/chat/CollapsibleSidebar";
import {
  TbAlertTriangle,
  TbActivity,
  TbUsers,
  TbHeartbeat,
} from "react-icons/tb";
import {
  useAccessControl,
  type AccessControlConfig,
} from "@/hooks/useAccessControl";
import { IconType } from "react-icons";

export default function ActiveConversationView() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { hasAccess } = useAccessControl();

  // Define quick access items
  const QUICK_ACTIONS: (AccessControlConfig & {
    title: string;
    description: string;
    icon: IconType;
    onClick: () => void;
  })[] = [
    {
      title: "Theft Detection",
      description: "View Real Time data and detect anomalies",
      icon: TbAlertTriangle,
      onClick: () => navigate("/theft-detection"),
      allowedRoles: ["ROLE_ADMINISTRATOR", "ROLE_FIELD_OFFICER"],
      requireAll: true,
    },
    {
      title: "Load Forecasting",
      description: "View Real Time data and detect patterns",
      icon: TbActivity,
      onClick: () => navigate("/load-forecasting"),
      allowedRoles: ["ROLE_ADMINISTRATOR"],
      requireAll: true,
    },
    {
      title: "Defaulter Analysis",
      description: "Predictive analysis for payments",
      icon: TbUsers,
      onClick: () => navigate("/defaulter-analysis"),
      allowedRoles: ["ROLE_ADMINISTRATOR", "ROLE_FIELD_OFFICER"],
      requireAll: true,
    },
    {
      title: "Asset Health",
      description: "Monitor health and aging of assets",
      icon: TbHeartbeat,
      onClick: () => navigate("/asset-health"),
      allowedRoles: ["ROLE_ADMINISTRATOR", "ROLE_FIELD_OFFICER"],
      requireAll: true,
    },
    {
      title: "Consumer Indexation",
      description: "Manage consumer indexing",
      icon: TbUsers,
      onClick: () => navigate("/consumer-indexation"),
      allowedRoles: ["ROLE_ADMINISTRATOR", "ROLE_FIELD_OFFICER"],
      requireAll: true,
    },
  ];

  // Filter actions based on roles and groups
  const visibleActions = QUICK_ACTIONS.filter((action) => {
    return hasAccess({
      allowedRoles: action.allowedRoles,
      allowedGroups: action.allowedGroups,
      requireAll: action.requireAll,
    });
  });

  return (
    <Box display="flex" style={{ height: "100vh", overflow: "hidden" }}>
      {/* Left: Chat History - Will be implemented later */}
      {/* <Box
        style={{
          width: "280px",
          backgroundColor: "var(--app-background-module)",
          borderRight: "1px solid var(--app-border)",
        }}
      >
        Chat History Sidebar
      </Box> */}

      {/* Center: Chat Box */}
      <Box
        display="flex"
        style={{
          flex: 1,
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Chat Window */}
        <Box
          ref={scrollContainerRef}
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          <ChatWindow scrollContainerRef={scrollContainerRef} />
        </Box>

        {/* Input Area */}
        <Box
          w="100%"
          display="flex"
          style={{
            flexDirection: "column",
            alignItems: "center",
            background: "transparent",
            padding: "16px",
            borderTop: "1px solid var(--app-border)",
          }}
        >
          <Box maw={900} w="100%">
            <ChatInput />
          </Box>
        </Box>
      </Box>

      {/* Right: Collapsible Sidebar with Quick Links */}
      {visibleActions.length > 0 && (
        <CollapsibleSidebar items={visibleActions} title="Quick Access Categories" initialCollapsed={true} />
      )}
    </Box>
  );
}

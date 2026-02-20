import { Box } from "@mantine/core";
import { useNavigate } from "react-router-dom";
import DashboardHero from "@/components/chat/dashboard/DashboardHero";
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

export default function DraftView() {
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
      {/* Center: Dashboard Hero + Chat Input */}
      <Box
        display="flex"
        style={{
          flex: 1,
          flexDirection: "column",
          overflow: "auto",
        }}
      >
        <Box style={{ flex: 1 }}>
          <DashboardHero />
        </Box>
        <Box w="100%" maw={900} mx="auto" mb="2rem" px="md">
          <ChatInput isHeroMode />
        </Box>
      </Box>

      {/* Right: Collapsible Sidebar with Quick Links (Expanded by default) */}
      {visibleActions.length > 0 && (
        <CollapsibleSidebar items={visibleActions} title="Quick Access Categories" initialCollapsed={false} />
      )}
    </Box>
  );
}

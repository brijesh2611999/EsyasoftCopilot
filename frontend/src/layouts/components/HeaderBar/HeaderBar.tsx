import {
  Group,
  Title,
  Burger,
  Box,
  Image,
  Avatar,
  Menu,
  UnstyledButton,
  rem,
} from "@mantine/core";
import { TbLogout } from "react-icons/tb";
import { useLayout } from "@/layouts/LayoutContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logoutUser } from "@/store/slices/authSlice";

export default function HeaderBar() {
  const { mobileOpened, toggleMobile, hasSidebar } = useLayout();
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);

  const getInitials = (u: any) => {
    if (u?.userName) {
      return u.userName.substring(0, 2).toUpperCase();
    }
    if (u?.userEmail) {
      return u.userEmail.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  return (
    <Group
      h="100%"
      justify="space-between"
      align="center"
      style={{ width: "100%" }}
    >
      <Group gap="sm">
        {hasSidebar && (
          <Burger
            opened={mobileOpened}
            onClick={toggleMobile}
            hiddenFrom="sm"
            size="sm"
            color="#000000"
          />
        )}
        <Title
          order={4}
          style={{
            color: "#000000",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <Box>
            <Image src="/images/logo-esyasoft.png" w={100} />
          </Box>
        </Title>
      </Group>
      <Menu
        shadow="md"
        width={200}
        position="bottom-end"
        transitionProps={{ transition: "pop-top-right" }}
      >
        <Menu.Target>
          <UnstyledButton>
            <Avatar
              radius="xl"
              src={null}
              alt="User profile"
              color="green"
              style={{ cursor: "pointer" }}
            >
              {getInitials(user)}
            </Avatar>
          </UnstyledButton>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Item
            color="red"
            leftSection={
              <TbLogout style={{ width: rem(14), height: rem(14) }} />
            }
            onClick={() => {
              dispatch(logoutUser(user?.userName));
            }}
          >
            Logout
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}

import { useAppSelector } from "@/store/hooks";
import { formatLabel } from "@/utils/formatLabel";
import { Box, Container, Image, Stack, Text, Title } from "@mantine/core";
import styles from "./DashboardHero.module.css";

export default function DashboardHero() {
  const user = useAppSelector((s) => s.auth.user);
  const firstName =
    user?.userName ||
    user?.loginID?.split("@")[0] ||
    user?.userEmail?.split("@")[0] ||
    "User";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const greeting = getGreeting();

  return (
    <Container
      size="lg"
      h="100%"
      display="flex"
      className={styles.heroContainer}
    >
      <Box className={styles.heroContent}>
        <Image src="/images/Rotating_earth_animated_transparent.gif" w={60} />
        <Stack gap="xs" align="center" mt="2rem" mb="3rem">
          <Title
            order={1}
            size={34}
            fw={700}
            c="var(--app-text-primary)"
            ta="center"
          >
            {greeting}, {formatLabel(firstName)}
          </Title>
          <Title
            order={2}
            size={34}
            fw={700}
            c="var(--app-text-primary)"
            ta="center"
          >
            What's on{" "}
            <Text span className={styles.highlightText} inherit>
              your mind?
            </Text>
          </Title>
          <Text c="dimmed" size="md" maw={500} ta="center" mt="sm">
            Copilot helps you find answers quickly
          </Text>
        </Stack>
      </Box>
    </Container>
  );
}

import {
  Box,
  Button,
  Container,
  Divider,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { TbLock, TbMail } from "react-icons/tb";
import { useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loginWithCredentials } from "@/store/slices/authSlice";
import { encryptAES256 } from "@/utils/encryption";
import { decryptAES256 } from "@/utils/decryption";
export default function LoginForm({
  setLoading,
}: {
  setLoading: (loading: boolean) => void;
}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { error } = useAppSelector((s) => s.auth);

  const form = useForm({
    initialValues: {
      username: "",
      password: "",
    },
    validate: {
      username: (value) => (value.length < 1 ? "Username is required" : null),
      password: (value) => (value.length < 1 ? "Password is required" : null),
    },
  });

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    console.log("Form Values:", values.password);

    const encryptedPassword = await encryptAES256(values.password);
    console.log("Encrypted Password:", encryptedPassword);
    const decryptedPassword = await decryptAES256(encryptedPassword);
    console.log("Decrypted Password:", decryptedPassword);


    // console.log(encryptedPassword);

    dispatch(
      loginWithCredentials({
        deviceID: "SYSTEM", // Hardcoded as required by backend
        username: values.username,
        password: encryptedPassword
        // password: values.password,
      }),
    )
      .unwrap()
      .then(() => {
        notifications.show({
          title: "Login Successful",
          message: "Welcome back! Redirecting to dashboard...",
          color: "green",
          autoClose: 3000,
        });
        setTimeout(() => {
          navigate("/chat", { replace: true });
        }, 500);
      })
      .catch((err) => {
        console.error("[LoginPage] Login failed:", err);
        notifications.show({
          title: "Login Failed",
          message: err || "Invalid credentials. Please try again.",
          color: "red",
          autoClose: 5000,
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <Box
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--mantine-color-white)",
      }}
    >
      <Container size={420} w="100%">
        <Stack gap="xl">
          <Stack gap={4}>
            <Title order={2} fw={700} size={32} c="dark.7">
              Welcome Back
            </Title>
            <Text c="dimmed" size="sm">
              Sign in to access your Utility Analytics Dashboard
            </Text>
          </Stack>

          <Divider />

          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack gap="md">
              {error && (
                <Text c="red" size="sm" fw={500}>
                  {error}
                </Text>
              )}

              <TextInput
                label="Username"
                placeholder="Enter your Username"
                required
                size="sm"
                leftSection={<TbMail size={18} />}
                {...form.getInputProps("username")}
              />

              <PasswordInput
                label="Password"
                placeholder="Enter Your password"
                required
                size="sm"
                leftSection={<TbLock size={18} />}
                {...form.getInputProps("password")}
              />

              <Button
                type="submit"
                mt="xl"
                color="dark.7"
                style={{ width: "fit-content", height: 48 }}
              >
                Sign In
              </Button>
            </Stack>
          </form>
        </Stack>
      </Container>
    </Box>
  );
}

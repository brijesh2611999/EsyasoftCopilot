import { BrowserRouter } from "react-router-dom";
import { Notifications } from "@mantine/notifications";
import { ReduxProvider } from "./redux.provider";
import { ThemeProviderComponent } from "./theme.provider";

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ReduxProvider>
      <BrowserRouter>
        <ThemeProviderComponent>
          <Notifications position="top-center" zIndex={2000} />
          {children}
        </ThemeProviderComponent>
      </BrowserRouter>
    </ReduxProvider>
  );
}

// Export individual providers for flexibility
export { ReduxProvider } from "./redux.provider";
export { ThemeProviderComponent as ThemeProvider } from "./theme.provider";

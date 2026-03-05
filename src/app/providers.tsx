import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Provider as ReduxProvider } from "react-redux";
import { ThemeProvider } from "@/app/theme-provider";
import { queryClient } from "@/lib/query-client";
import { store } from "@/store";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </ReduxProvider>
    </ThemeProvider>
  );
}

/**
 * @file query-client.ts
 * @description React Query (TanStack Query) client သတ်မှတ်ခြင်း
 * staleTime 30s - data ကို 30 စက္ကန့်အတွင်း fresh ဟု ယူဆသည်
 * 401/403 ဖြစ်ပါက retry မလုပ်ပါ (login လိုအပ်သည်)
 */
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        const statusCode = (error as { statusCode?: number })?.statusCode ?? 500;
        if (statusCode === 401 || statusCode === 403) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

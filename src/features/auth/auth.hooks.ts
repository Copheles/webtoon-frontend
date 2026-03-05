import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMe, login, logout, register } from "@/features/auth/auth.api";
import { authKeys } from "@/features/auth/auth.keys";
import { clearSession, setHydrated, setSession } from "@/features/auth/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

export function useBootstrapAuth() {
  const dispatch = useAppDispatch();

  const meQuery = useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchMe,
    retry: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (meQuery.isSuccess) {
      dispatch(setSession(meQuery.data));
      dispatch(setHydrated(true));
      return;
    }

    if (meQuery.isError) {
      dispatch(clearSession());
      dispatch(setHydrated(true));
    }
  }, [dispatch, meQuery.data, meQuery.isError, meQuery.isSuccess]);

  return meQuery;
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: async (user) => {
      dispatch(setSession(user));
      dispatch(setHydrated(true));
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: async (user) => {
      dispatch(setSession(user));
      dispatch(setHydrated(true));
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useLogoutMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      dispatch(clearSession());
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

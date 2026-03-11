import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { login, logout, register } from "@/features/auth/auth.api";
import { authKeys } from "@/features/auth/auth.keys";
import { fetchProfile } from "@/features/profile/profile.api";
import { profileKeys } from "@/features/profile/profile.keys";
import { clearSession, setHydrated, setSession } from "@/features/auth/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

export function useBootstrapAuth() {
  const dispatch = useAppDispatch();

  const profileQuery = useQuery({
    queryKey: profileKeys.detail(),
    queryFn: fetchProfile,
    retry: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (profileQuery.isSuccess) {
      dispatch(setSession(profileQuery.data));
      dispatch(setHydrated(true));
      return;
    }

    if (profileQuery.isError) {
      dispatch(clearSession());
      dispatch(setHydrated(true));
    }
  }, [dispatch, profileQuery.data, profileQuery.isError, profileQuery.isSuccess]);

  return profileQuery;
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: async (user) => {
      dispatch(setSession(user));
      dispatch(setHydrated(true));
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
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
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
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
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

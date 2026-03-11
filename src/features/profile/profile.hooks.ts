import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import {
  fetchProfile,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
} from "@/features/profile/profile.api";
import { profileKeys } from "@/features/profile/profile.keys";
import { setSession } from "@/features/auth/auth.slice";
import { authKeys } from "@/features/auth/auth.keys";

export function useProfileQuery() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: fetchProfile,
    staleTime: 30_000,
  });
}

export function useUpdateProfileMutation() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      dispatch(setSession(user));
      queryClient.setQueryData(profileKeys.detail(), { user });
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
  });
}

export function useUploadAvatarMutation() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (user) => {
      dispatch(setSession(user));
      queryClient.setQueryData(profileKeys.detail(), { user });
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
  });
}

export function useDeleteAvatarMutation() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAvatar,
    onSuccess: (user) => {
      dispatch(setSession(user));
      queryClient.setQueryData(profileKeys.detail(), { user });
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
  });
}

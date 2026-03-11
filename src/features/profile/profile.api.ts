import { env } from "@/lib/env";
import { apiClient, unwrapResponse } from "@/lib/api-client";
import type { ApiSuccess } from "@/types/api";
import type { AuthUser } from "@/types/auth";

export type ProfileUser = AuthUser & {
  createdAt: string;
};

export type ProfileResponse = {
  user: ProfileUser;
};

export type UpdateProfilePayload = {
  name?: string | null;
};

export async function fetchProfile(): Promise<ProfileUser> {
  const data = await unwrapResponse<ProfileResponse>(
    apiClient.get<ApiSuccess<ProfileResponse>>("/profile"),
  );
  return data.user;
}

export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<ProfileUser> {
  const data = await unwrapResponse<ProfileResponse>(
    apiClient.put<ApiSuccess<ProfileResponse>>("/profile", payload),
  );
  return data.user;
}

export async function uploadAvatar(file: File): Promise<ProfileUser> {
  const formData = new FormData();
  formData.append("avatar", file);

  const data = await unwrapResponse<ProfileResponse>(
    apiClient.put<ApiSuccess<ProfileResponse>>("/profile/avatar", formData),
  );
  return data.user;
}

export async function deleteAvatar(): Promise<ProfileUser> {
  const data = await unwrapResponse<ProfileResponse>(
    apiClient.delete<ApiSuccess<ProfileResponse>>("/profile/avatar"),
  );
  return data.user;
}

/** Public avatar URL for display (no auth required) */
export function getAvatarUrl(userId: string): string {
  return `${env.apiUrl}/profile/avatar/${userId}`;
}

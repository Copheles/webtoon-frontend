import { apiClient, unwrapResponse } from "@/lib/api-client";
import type { AuthUser, LoginPayload, RegisterPayload } from "@/types/auth";
import type { ApiSuccess } from "@/types/api";

type AuthPayload = {
  user: AuthUser;
  token: string;
};

type MePayload = Pick<AuthUser, "id" | "email" | "role">;

export async function register(payload: RegisterPayload): Promise<AuthUser> {
  const data = await unwrapResponse<AuthPayload>(
    apiClient.post<ApiSuccess<AuthPayload>>("/auth/register", payload),
  );

  return data.user;
}

export async function login(payload: LoginPayload): Promise<AuthUser> {
  const data = await unwrapResponse<AuthPayload>(
    apiClient.post<ApiSuccess<AuthPayload>>("/auth/login", payload),
  );

  return data.user;
}

export async function logout(): Promise<void> {
  await unwrapResponse<Record<string, never>>(
    apiClient.post<ApiSuccess<Record<string, never>>>("/auth/logout"),
  );
}

export async function fetchMe(): Promise<MePayload> {
  return unwrapResponse<MePayload>(
    apiClient.get<ApiSuccess<MePayload>>("/auth/me"),
  );
}

import axios, { AxiosError, type AxiosResponse } from "axios";
import { env } from "@/lib/env";
import type { ApiErrorResponse, ApiSuccess } from "@/types/api";

export class ApiClientError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
  }
}

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function toApiClientError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) return error;

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    const responseBody = axiosError.response?.data;
    const message = responseBody?.message ?? axiosError.message ?? "Request failed";
    const statusCode = responseBody?.statusCode ?? axiosError.response?.status ?? 500;
    return new ApiClientError(message, statusCode);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message, 500);
  }

  return new ApiClientError("Unknown request error", 500);
}

export async function unwrapResponse<T>(
  request: Promise<AxiosResponse<ApiSuccess<T>>>,
): Promise<T> {
  try {
    const response = await request;
    return response.data.data;
  } catch (error) {
    throw toApiClientError(error);
  }
}

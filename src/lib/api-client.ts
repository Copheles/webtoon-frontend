/**
 * @file api-client.ts
 * @description Backend API သို့ HTTP request များ ပို့ခြင်း
 *
 * withCredentials: true - cookie (session) များ အလိုအလျောက် ပို့သည်
 * ထို့ကြောင့် login ပြီးပါက API များကို auth လိုအပ်သော endpoint များသို့ ခေါ်နိုင်သည်
 *
 * unwrapResponse - response.data.data ကို ထုတ်ယူပြီး error ဖြစ်ပါက ApiClientError ပစ်သည်
 */
import axios, { AxiosError, type AxiosResponse } from "axios";
import { env } from "@/lib/env";
import type { ApiErrorResponse, ApiSuccess } from "@/types/api";

/** API error ကို statusCode နှင့်အတူ ပြန်ခြင်း - 401 ဖြစ်ပါက login redirect လုပ်နိုင်သည် */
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

/** Remove Content-Type for FormData so browser sets multipart boundary */
apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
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

/** API response မှ data ကို ထုတ်ယူသည် - error ဖြစ်ပါက ApiClientError ပစ်သည် */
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

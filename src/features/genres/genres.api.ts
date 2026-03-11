import { apiClient, unwrapResponse } from "@/lib/api-client";
import type { ApiSuccess } from "@/types/api";
import type { Genre } from "@/types/webtoon";

export type GenresListResponse = {
  genres: Genre[];
};

export async function fetchGenres(): Promise<GenresListResponse> {
  return unwrapResponse<GenresListResponse>(
    apiClient.get<ApiSuccess<GenresListResponse>>("/genres"),
  );
}

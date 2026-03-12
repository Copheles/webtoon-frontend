import { env } from "@/lib/env";
import { apiClient, unwrapResponse } from "@/lib/api-client";
import type { ApiSuccess } from "@/types/api";
import type {
  ChapterDetailResponse,
  ChapterListResponse,
  WebtoonDetailResponse,
  WebtoonListResponse,
  WebtoonType,
} from "@/types/webtoon";

export type WebtoonListParams = {
  page?: number;
  limit?: number;
  q?: string;
  title?: string;
  author?: string;
  type?: WebtoonType;
  genreId?: string;
  sortBy?: "createdAt" | "updatedAt" | "title" | "releasedAt";
  sortOrder?: "asc" | "desc";
};

export type ChapterListParams = {
  page?: number;
  limit?: number;
  q?: string;
  title?: string;
  number?: number;
  sortBy?: "number" | "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
};

function toQueryString(params: Record<string, string | number | undefined>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === "") return;
    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query.length > 0 ? `?${query}` : "";
}

export async function fetchWebtoons(params: WebtoonListParams): Promise<WebtoonListResponse> {
  const query = toQueryString({
    page: params.page,
    limit: params.limit,
    q: params.q,
    title: params.title,
    author: params.author,
    type: params.type,
    genreId: params.genreId,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

  return unwrapResponse<WebtoonListResponse>(
    apiClient.get<ApiSuccess<WebtoonListResponse>>(`/webtoons${query}`),
  );
}

export async function fetchWebtoon(webtoonId: string): Promise<WebtoonDetailResponse> {
  return unwrapResponse<WebtoonDetailResponse>(
    apiClient.get<ApiSuccess<WebtoonDetailResponse>>(`/webtoons/${webtoonId}`),
  );
}

export async function fetchChapters(
  webtoonId: string,
  params: ChapterListParams,
): Promise<ChapterListResponse> {
  const query = toQueryString({
    page: params.page,
    limit: params.limit,
    q: params.q,
    title: params.title,
    number: params.number,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

  return unwrapResponse<ChapterListResponse>(
    apiClient.get<ApiSuccess<ChapterListResponse>>(`/webtoons/${webtoonId}/chapters${query}`),
  );
}

export async function fetchChapter(
  webtoonId: string,
  chapterId: string,
): Promise<ChapterDetailResponse> {
  return unwrapResponse<ChapterDetailResponse>(
    apiClient.get<ApiSuccess<ChapterDetailResponse>>(
      `/webtoons/${webtoonId}/chapters/${chapterId}`,
    ),
  );
}

export function getChapterPageImageUrl(
  webtoonId: string,
  chapterId: string,
  pageNumber: number,
): string {
  return `${env.apiUrl}/webtoons/${webtoonId}/chapters/${chapterId}/pages/${pageNumber}`;
}

export type ChapterReadUrlsResponse = {
  pages: Array<{ pageNumber: number; url: string; expiresAt: string }>;
};

export async function fetchChapterReadUrls(
  webtoonId: string,
  chapterId: string,
  expiresIn?: number,
): Promise<ChapterReadUrlsResponse> {
  const query = expiresIn != null ? `?expiresIn=${expiresIn}` : "";
  return unwrapResponse<ChapterReadUrlsResponse>(
    apiClient.get<ApiSuccess<ChapterReadUrlsResponse>>(
      `/webtoons/${webtoonId}/chapters/${chapterId}/read-urls${query}`,
    ),
  );
}

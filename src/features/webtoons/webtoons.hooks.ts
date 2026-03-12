import { useQuery } from "@tanstack/react-query";
import {
  fetchChapter,
  fetchChapterReadUrls,
  fetchChapters,
  fetchWebtoon,
  fetchWebtoons,
  type ChapterListParams,
  type WebtoonListParams,
} from "@/features/webtoons/webtoons.api";
import { webtoonKeys } from "@/features/webtoons/webtoons.keys";

export function useWebtoonsQuery(params: WebtoonListParams) {
  return useQuery({
    queryKey: webtoonKeys.list(params),
    queryFn: () => fetchWebtoons(params),
  });
}

export function useWebtoonDetailQuery(webtoonId: string) {
  return useQuery({
    queryKey: webtoonKeys.detail(webtoonId),
    queryFn: () => fetchWebtoon(webtoonId),
    enabled: webtoonId.length > 0,
  });
}

export function useChaptersQuery(
  webtoonId: string,
  params: ChapterListParams,
  options?: { enabled?: boolean },
) {
  const enabled = options?.enabled ?? webtoonId.length > 0;
  return useQuery({
    queryKey: webtoonKeys.chapters(webtoonId, params),
    queryFn: () => fetchChapters(webtoonId, params),
    enabled: webtoonId.length > 0 && enabled,
  });
}

export function useChapterQuery(webtoonId: string, chapterId: string) {
  return useQuery({
    queryKey: webtoonKeys.chapter(webtoonId, chapterId),
    queryFn: () => fetchChapter(webtoonId, chapterId),
    enabled: webtoonId.length > 0 && chapterId.length > 0,
  });
}

export function useChapterReadUrlsQuery(
  webtoonId: string,
  chapterId: string,
  options?: { enabled?: boolean; expiresIn?: number },
) {
  const enabled = options?.enabled ?? (webtoonId.length > 0 && chapterId.length > 0);
  return useQuery({
    queryKey: webtoonKeys.chapterReadUrls(webtoonId, chapterId, options?.expiresIn),
    queryFn: () =>
      fetchChapterReadUrls(webtoonId, chapterId, options?.expiresIn),
    enabled,
  });
}

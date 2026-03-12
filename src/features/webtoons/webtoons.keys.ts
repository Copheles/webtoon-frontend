import type {
  ChapterListParams,
  WebtoonListParams,
} from "@/features/webtoons/webtoons.api";

export const webtoonKeys = {
  all: ["webtoons"] as const,
  list: (params: WebtoonListParams) => [...webtoonKeys.all, "list", params] as const,
  detail: (webtoonId: string) => [...webtoonKeys.all, "detail", webtoonId] as const,
  chapters: (webtoonId: string, params: ChapterListParams) =>
    [...webtoonKeys.all, "chapters", webtoonId, params] as const,
  chapter: (webtoonId: string, chapterId: string) =>
    [...webtoonKeys.all, "chapter", webtoonId, chapterId] as const,
  chapterReadUrls: (webtoonId: string, chapterId: string, expiresIn?: number) =>
    [...webtoonKeys.all, "chapterReadUrls", webtoonId, chapterId, expiresIn] as const,
};

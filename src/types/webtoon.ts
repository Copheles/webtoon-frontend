import type { PaginationMeta } from "@/types/api";

export type WebtoonType = "BOYLOVE" | "GIRLLOVE" | "NORMAL";

export type Genre = {
  id: string;
  name: string;
  slug: string;
};

export type Webtoon = {
  id: string;
  title: string;
  coverImageUrl: string | null;
  subtitle: string | null;
  description: string | null;
  type: WebtoonType;
  author: string;
  releasedAt: string | null;
  postedById: string;
  createdAt: string;
  updatedAt: string;
  genres?: Genre[];
  _count?: {
    chapters: number;
  };
};

export type Chapter = {
  id: string;
  number: number;
  title: string | null;
  totalPages: number;
  webtoonId: string;
  createdAt: string;
  updatedAt: string;
};

export type WebtoonListResponse = {
  webtoons: Webtoon[];
  pagination: PaginationMeta;
  filters: Record<string, string | number | null>;
  sort: {
    by: string;
    order: "asc" | "desc";
  };
};

export type WebtoonDetailResponse = {
  webtoon: Webtoon;
};

export type ChapterListResponse = {
  chapters: Chapter[];
  pagination: PaginationMeta;
  filters: Record<string, string | number | null>;
  sort: {
    by: string;
    order: "asc" | "desc";
  };
};

export type ChapterDetailResponse = {
  chapter: Chapter;
};

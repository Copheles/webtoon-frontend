import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthImage } from "@/components/auth-image";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getChapterPageImageUrl } from "@/features/webtoons/webtoons.api";
import {
  useChapterQuery,
  useChapterReadUrlsQuery,
} from "@/features/webtoons/webtoons.hooks";
import { ApiClientError, toApiClientError } from "@/lib/api-client";

/**
 * Chapter reader: fetches chapter metadata + presigned R2 URLs, then loads
 * each page image directly from R2 (no backend proxy). One API call for
 * metadata, one for read-urls, then direct R2 fetches per image.
 */
export function ChapterReaderPage() {
  const navigate = useNavigate();
  const { webtoonId = "", chapterId = "" } = useParams<{
    webtoonId: string;
    chapterId: string;
  }>();

  const chapterQuery = useChapterQuery(webtoonId, chapterId);
  const readUrlsQuery = useChapterReadUrlsQuery(webtoonId, chapterId, {
    enabled: !!chapterQuery.data?.chapter,
    expiresIn: 3600,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  const totalPages = chapterQuery.data?.chapter.totalPages ?? 0;
  const pageUrlMap = useMemo(() => {
    const map: Record<number, string> = {};
    readUrlsQuery.data?.pages.forEach((p) => {
      map[p.pageNumber] = p.url;
    });
    return map;
  }, [readUrlsQuery.data?.pages]);

  const useDirectR2 = readUrlsQuery.isSuccess && readUrlsQuery.data.pages.length > 0;
  const useProxyFallback =
    readUrlsQuery.isError &&
    readUrlsQuery.error instanceof ApiClientError &&
    readUrlsQuery.error.statusCode === 503;

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el || totalPages === 0) return;

    const { scrollTop, scrollHeight, clientHeight } = el;
    const scrollable = scrollHeight - clientHeight;
    const pct = scrollable > 0 ? Math.min(100, (scrollTop / scrollable) * 100) : 0;
    setProgress(pct);

    if (scrollTop > lastScrollY.current && scrollTop > 80) {
      setHeaderVisible(false);
    } else {
      setHeaderVisible(true);
    }
    lastScrollY.current = scrollTop;
  }, [totalPages]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const err = chapterQuery.error ?? readUrlsQuery.error;
    if (
      err instanceof ApiClientError &&
      err.statusCode === 401
    ) {
      const redirect = `/webtoons/${webtoonId}/chapters/${chapterId}/read`;
      navigate(`/login?redirect=${encodeURIComponent(redirect)}`, { replace: true });
    }
  }, [chapterQuery.error, readUrlsQuery.error, navigate, webtoonId, chapterId]);

  if (chapterQuery.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Skeleton className="h-[60vh] w-full max-w-md rounded-lg bg-muted" />
      </div>
    );
  }

  if (chapterQuery.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Alert className="max-w-md border-red-500/30 bg-red-500/10">
          <AlertTitle>Could not load chapter</AlertTitle>
          <AlertDescription>
            {toApiClientError(chapterQuery.error).message}
          </AlertDescription>
          <Button asChild className="mt-4">
            <Link to={`/webtoons/${webtoonId}#chapters`}>Back to chapters</Link>
          </Button>
        </Alert>
      </div>
    );
  }

  if (
    chapterQuery.isSuccess &&
    !useDirectR2 &&
    !useProxyFallback &&
    readUrlsQuery.isError
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Alert className="max-w-md border-red-500/30 bg-red-500/10">
          <AlertTitle>Could not load images</AlertTitle>
          <AlertDescription>
            {toApiClientError(readUrlsQuery.error).message}
          </AlertDescription>
          <Button asChild className="mt-4">
            <Link to={`/webtoons/${webtoonId}#chapters`}>Back to chapters</Link>
          </Button>
        </Alert>
      </div>
    );
  }

  const chapter = chapterQuery.data?.chapter;
  if (!chapter) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Alert className="max-w-md">
          <AlertTitle>Chapter not found</AlertTitle>
          <Button asChild className="mt-4">
            <Link to={`/webtoons/${webtoonId}#chapters`}>Back to chapters</Link>
          </Button>
        </Alert>
      </div>
    );
  }

  const pageNumbers = Array.from({ length: chapter.totalPages }, (_, i) => i + 1);

  return (
    <div className="relative flex h-full flex-col">
      <header
        className={`fixed left-0 right-0 top-0 z-40 flex items-center justify-between gap-4 bg-gradient-to-b from-black/90 to-transparent px-4 py-3 transition-transform duration-300 ${
          headerVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 hover:text-white"
        >
          <Link to={`/webtoons/${webtoonId}#chapters`}>← Chapters</Link>
        </Button>
        <h1 className="truncate text-sm font-medium text-white/90">
          Ch. {chapter.number}
          {chapter.title ? ` — ${chapter.title}` : ""}
        </h1>
        <div className="w-20" />
      </header>

      <div className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-muted-foreground/20">
        <div
          className="h-full bg-primary transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto overscroll-contain"
        style={{ scrollBehavior: "smooth" }}
      >
        <div className="flex min-h-full flex-col items-center pt-12 pb-8">
          {pageNumbers.map((pageNum) => {
            if (useDirectR2 && pageUrlMap[pageNum]) {
              return (
                <div
                  key={pageNum}
                  className="w-full max-w-2xl px-2 sm:px-4"
                >
                  <img
                    src={pageUrlMap[pageNum]}
                    alt={`Page ${pageNum}`}
                    className="block w-full object-contain"
                    loading={pageNum <= 3 ? "eager" : "lazy"}
                  />
                </div>
              );
            }
            if (useProxyFallback) {
              return (
                <div
                  key={pageNum}
                  className="w-full max-w-2xl px-2 sm:px-4"
                >
                  <AuthImage
                    src={`${getChapterPageImageUrl(webtoonId, chapterId, pageNum)}?v=${encodeURIComponent(chapter.updatedAt)}`}
                    alt={`Page ${pageNum}`}
                    className="block w-full object-contain"
                    loading={pageNum <= 3 ? "eager" : "lazy"}
                    variant="dark"
                  />
                </div>
              );
            }
            return (
              <div
                key={pageNum}
                className="w-full max-w-2xl px-2 sm:px-4 flex min-h-[200px] items-center justify-center border border-white/20 bg-white/10 rounded-md"
              >
                <span className="text-sm text-white/70">Loading...</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-8" />
    </div>
  );
}

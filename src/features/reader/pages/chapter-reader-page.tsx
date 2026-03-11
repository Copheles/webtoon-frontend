import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthImage } from "@/components/auth-image";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getChapterPageImageUrl } from "@/features/webtoons/webtoons.api";
import { useChapterQuery } from "@/features/webtoons/webtoons.hooks";
import { ApiClientError, toApiClientError } from "@/lib/api-client";

/**
 * Chapter reader: fetches chapter metadata, then loads each page image 1-by-1
 * through the backend (auth required). Simple flow: one API call for metadata,
 * one request per image.
 */
export function ChapterReaderPage() {
  const navigate = useNavigate();
  const { webtoonId = "", chapterId = "" } = useParams<{
    webtoonId: string;
    chapterId: string;
  }>();

  const chapterQuery = useChapterQuery(webtoonId, chapterId);
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  const totalPages = chapterQuery.data?.chapter.totalPages ?? 0;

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
    if (
      chapterQuery.isError &&
      chapterQuery.error instanceof ApiClientError &&
      chapterQuery.error.statusCode === 401
    ) {
      const redirect = `/webtoons/${webtoonId}/chapters/${chapterId}/read`;
      navigate(`/login?redirect=${encodeURIComponent(redirect)}`, { replace: true });
    }
  }, [chapterQuery.isError, chapterQuery.error, navigate, webtoonId, chapterId]);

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
          {pageNumbers.map((pageNum) => (
            <div
              key={pageNum}
              className="w-full max-w-2xl px-2 sm:px-4"
            >
              <AuthImage
                src={getChapterPageImageUrl(webtoonId, chapterId, pageNum)}
                alt={`Page ${pageNum}`}
                className="block w-full object-contain"
                loading={pageNum <= 3 ? "eager" : "lazy"}
                variant="dark"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="h-8" />
    </div>
  );
}

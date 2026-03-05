import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getChapterPageImageUrl } from "@/features/webtoons/webtoons.api";
import { useChapterQuery } from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";

function parsePage(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return parsed;
}

export function ChapterReaderPage() {
  const navigate = useNavigate();
  const { webtoonId = "", chapterId = "" } = useParams<{
    webtoonId: string;
    chapterId: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const chapterQuery = useChapterQuery(webtoonId, chapterId);
  const [imageFailed, setImageFailed] = useState(false);

  const selectedPage = parsePage(searchParams.get("p"), 1);
  const totalPages = chapterQuery.data?.chapter.totalPages ?? 1;
  const clampedPage = Math.min(Math.max(selectedPage, 1), totalPages);

  const imageUrl = useMemo(
    () => getChapterPageImageUrl(webtoonId, chapterId, clampedPage),
    [chapterId, clampedPage, webtoonId],
  );

  const setPage = (pageNumber: number) => {
    const next = new URLSearchParams(searchParams);
    if (pageNumber <= 1) next.delete("p");
    else next.set("p", String(pageNumber));
    setSearchParams(next);
    setImageFailed(false);
  };

  if (chapterQuery.isPending) {
    return <Skeleton className="h-[440px] w-full" />;
  }

  if (chapterQuery.isError) {
    return (
      <Alert className="border-destructive/50 bg-destructive/5">
        <AlertTitle>Could not load chapter</AlertTitle>
        <AlertDescription>{toApiClientError(chapterQuery.error).message}</AlertDescription>
      </Alert>
    );
  }

  const chapter = chapterQuery.data?.chapter;
  if (!chapter) {
    return (
      <Alert>
        <AlertTitle>Chapter not found</AlertTitle>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">
          Chapter {chapter.number}
          {chapter.title ? ` - ${chapter.title}` : ""}
        </h1>
        <Button asChild variant="outline">
          <Link to={`/webtoons/${webtoonId}/read`}>Back to chapters</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
            <p className="text-sm text-muted-foreground">
              Page {clampedPage} of {chapter.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage(clampedPage - 1)}
                disabled={clampedPage <= 1}
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={() => setPage(clampedPage + 1)}
                disabled={clampedPage >= chapter.totalPages}
              >
                Next
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border bg-muted">
            {!imageFailed ? (
              <img
                key={imageUrl}
                src={imageUrl}
                alt={`Chapter ${chapter.number} page ${clampedPage}`}
                className="mx-auto max-h-[80vh] w-auto"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="space-y-3 p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Could not load this page image. Your session may have expired.
                </p>
                <Button type="button" onClick={() => navigate("/login")}>
                  Login again
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

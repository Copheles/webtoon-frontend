import { useSearchParams, Link, useParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useChaptersQuery,
  useWebtoonDetailQuery,
} from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return parsed;
}

export function ChapterListPage() {
  const { webtoonId = "" } = useParams<{ webtoonId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parsePositiveInt(searchParams.get("page"), 1);

  const webtoonQuery = useWebtoonDetailQuery(webtoonId);
  const chaptersQuery = useChaptersQuery(webtoonId, {
    page: currentPage,
    limit: 30,
    sortBy: "number",
    sortOrder: "asc",
  });

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      next.delete("page");
    } else {
      next.set("page", String(nextPage));
    }
    setSearchParams(next);
  };

  if (webtoonQuery.isPending || chaptersQuery.isPending) {
    return <Skeleton className="h-[340px] w-full" />;
  }

  if (webtoonQuery.isError || chaptersQuery.isError) {
    return (
      <Alert className="border-destructive/50 bg-destructive/5">
        <AlertTitle>Could not load reader data</AlertTitle>
        <AlertDescription>
          {toApiClientError(webtoonQuery.error ?? chaptersQuery.error).message}
        </AlertDescription>
      </Alert>
    );
  }

  const webtoon = webtoonQuery.data?.webtoon;
  const chapters = chaptersQuery.data?.chapters ?? [];

  if (!webtoon || !chaptersQuery.data) {
    return (
      <Alert>
        <AlertTitle>Webtoon not found</AlertTitle>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{webtoon.title}</h1>
        <p className="text-sm text-muted-foreground">
          You are logged in. Select a chapter to start reading.
        </p>
      </div>

      <div className="grid gap-3">
        {chapters.map((chapter) => (
          <Card key={chapter.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                Chapter {chapter.number}
                {chapter.title ? ` - ${chapter.title}` : ""}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between pt-0">
              <p className="text-sm text-muted-foreground">{chapter.totalPages} pages</p>
              <Button asChild>
                <Link to={`/webtoons/${webtoon.id}/chapters/${chapter.id}/read`}>
                  Read chapter
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {chapters.length === 0 && (
        <p className="text-sm text-muted-foreground">No chapters are available yet.</p>
      )}

      <div className="flex items-center justify-between rounded-xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">
          Page {chaptersQuery.data.pagination.page} of {chaptersQuery.data.pagination.totalPages}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setPage(currentPage - 1)}
            disabled={!chaptersQuery.data.pagination.hasPrevPage}
          >
            Previous
          </Button>
          <Button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={!chaptersQuery.data.pagination.hasNextPage}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

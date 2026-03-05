import { Link, useParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWebtoonDetailQuery } from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";

export function WebtoonDetailPage() {
  const { webtoonId = "" } = useParams<{ webtoonId: string }>();
  const detailQuery = useWebtoonDetailQuery(webtoonId);

  if (detailQuery.isPending) {
    return <Skeleton className="h-[420px] w-full" />;
  }

  if (detailQuery.isError) {
    return (
      <Alert className="border-destructive/50 bg-destructive/5">
        <AlertTitle>Could not load webtoon</AlertTitle>
        <AlertDescription>{toApiClientError(detailQuery.error).message}</AlertDescription>
      </Alert>
    );
  }

  const webtoon = detailQuery.data?.webtoon;
  if (!webtoon) {
    return (
      <Alert>
        <AlertTitle>Webtoon not found</AlertTitle>
      </Alert>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="relative h-72 w-full bg-gradient-to-br from-sky-400/80 via-blue-500 to-blue-700">
        {webtoon.coverImageUrl ? (
          <img src={webtoon.coverImageUrl} alt={webtoon.title} className="h-full w-full object-cover" />
        ) : null}
      </div>

      <CardContent className="space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{webtoon.type}</Badge>
          <span className="text-sm text-muted-foreground">By {webtoon.author}</span>
        </div>
        <h1 className="text-3xl font-semibold">{webtoon.title}</h1>
        <p className="text-muted-foreground">{webtoon.subtitle || webtoon.description || "No synopsis yet."}</p>

        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to={`/webtoons/${webtoon.id}/read`}>Read this webtoon</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to list</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

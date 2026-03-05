import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Webtoon } from "@/types/webtoon";

type WebtoonCardProps = {
  webtoon: Webtoon;
};

export function WebtoonCard({ webtoon }: WebtoonCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="relative h-48 bg-gradient-to-br from-sky-400/90 via-blue-500 to-blue-700">
        {webtoon.coverImageUrl ? (
          <img
            src={webtoon.coverImageUrl}
            alt={webtoon.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-end p-4">
            <span className="rounded-md bg-black/30 px-2 py-1 text-xs font-medium text-white">
              No cover
            </span>
          </div>
        )}
      </div>

      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary">{webtoon.type}</Badge>
          <span className="text-xs text-muted-foreground">
            {webtoon._count?.chapters ?? 0} chapters
          </span>
        </div>
        <CardTitle className="line-clamp-2 text-lg">{webtoon.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {webtoon.subtitle || webtoon.description || "No synopsis yet."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-1 text-sm text-muted-foreground">
        <p>Author: {webtoon.author}</p>
      </CardContent>

      <CardFooter className="mt-auto flex gap-2">
        <Button asChild variant="outline" className="w-full">
          <Link to={`/webtoons/${webtoon.id}`}>Details</Link>
        </Button>
        <Button asChild className="w-full">
          <Link to={`/webtoons/${webtoon.id}/read`}>Read</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

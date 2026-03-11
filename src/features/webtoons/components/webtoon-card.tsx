import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen } from "lucide-react";
import type { Webtoon } from "@/types/webtoon";

type WebtoonCardProps = {
  webtoon: Webtoon;
};

export function WebtoonCard({ webtoon }: WebtoonCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      to={`/webtoons/${webtoon.id}`}
      className="group flex flex-col gap-3 transition-all duration-300"
    >
      {/* Poster Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted shadow-sm ring-1 ring-border/10">
        {webtoon.coverImageUrl && !imageError ? (
          <>
            {!imageLoaded && (
              <Skeleton className="absolute inset-0 rounded-xl" />
            )}
            <img
              src={webtoon.coverImageUrl}
              alt={webtoon.title}
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-muted to-muted/50 p-6 text-center">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
              {imageError ? "Failed to load" : "No Cover"}
            </span>
          </div>
        )}

        {/* Overlay Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5 max-w-[80%]">
          <Badge className="bg-background/90 text-[10px] font-bold text-foreground backdrop-blur-md border-none shadow-sm hover:bg-background/90">
            {webtoon.type}
          </Badge>
          {webtoon.genres?.slice(0, 2).map((g) => (
            <Badge
              key={g.id}
              variant="secondary"
              className="text-[9px] font-medium bg-primary/20 text-primary border-none"
            >
              {g.name}
            </Badge>
          ))}
        </div>

        {/* Chapter Count Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{webtoon._count?.chapters ?? 0} Chapters</span>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="flex flex-col gap-1 px-1">
        <h3 className="line-clamp-1 text-sm font-semibold leading-snug tracking-tight group-hover:text-primary transition-colors">
          {webtoon.title}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-1 text-[12px] text-muted-foreground">
            {webtoon.author}
          </p>
          <span className="shrink-0 text-[11px] font-medium text-muted-foreground/60">
            {webtoon._count?.chapters ?? 0} Ch.
          </span>
        </div>
      </div>
    </Link>
  );
}

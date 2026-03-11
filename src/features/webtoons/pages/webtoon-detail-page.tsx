import { Link, useParams, useSearchParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  selectAuthHydrated,
  selectIsAuthenticated,
} from "@/features/auth/auth.selectors";
import {
  useChaptersQuery,
  useWebtoonDetailQuery,
} from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";
import { useAppSelector } from "@/store/hooks";
import {
  BookOpen,
  ArrowLeft,
  Calendar,
  User,
  Info,
  Clock,
  Play,
  LogIn,
  UserPlus,
} from "lucide-react";

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return parsed;
}

export function WebtoonDetailPage() {
  const { webtoonId = "" } = useParams<{ webtoonId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parsePositiveInt(searchParams.get("page"), 1);

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const hydrated = useAppSelector(selectAuthHydrated);

  const detailQuery = useWebtoonDetailQuery(webtoonId);
  const chaptersQuery = useChaptersQuery(
    webtoonId,
    {
      page: currentPage,
      limit: 20,
      sortBy: "number",
      sortOrder: "desc",
    },
    { enabled: isAuthenticated },
  );

  if (detailQuery.isPending) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-[300px] md:h-[450px] w-full rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (detailQuery.isError) {
    return (
      <div className="container mx-auto px-4 py-10">
        <Alert variant="destructive" className="max-w-2xl mx-auto">
          <AlertTitle>Could not load webtoon</AlertTitle>
          <AlertDescription>
            {toApiClientError(detailQuery.error).message}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const webtoon = detailQuery.data?.webtoon;
  if (!webtoon) return null;

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    nextPage <= 1 ? next.delete("page") : next.set("page", String(nextPage));
    setSearchParams(next);
  };

  const chapters = chaptersQuery.data?.chapters ?? [];
  const pagination = chaptersQuery.data?.pagination;
  const redirectUrl = encodeURIComponent(`/webtoons/${webtoonId}#chapters`);

  return (
    <div className="min-h-screen pb-20">
      {/* --- HERO SECTION --- */}
      <div className="relative w-full overflow-hidden bg-muted pt-10 md:pt-0">
        {/* Background Blur Image - Hidden on very small screens for performance */}
        {webtoon.coverImageUrl && (
          <div
            className="absolute inset-0 scale-110 blur-[80px] opacity-30 pointer-events-none"
            style={{
              backgroundImage: `url(${webtoon.coverImageUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        )}

        {/* Modern Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20 md:via-background/40" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 md:pt-24 pb-10">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10">
            {/* Cover Image - Centered on mobile, Side-aligned on desktop */}
            <div className="w-48 sm:w-56 md:w-64 shrink-0 shadow-2xl shadow-black/60 rounded-xl overflow-hidden border-4 border-background/50 backdrop-blur-sm z-10">
              <img
                src={webtoon.coverImageUrl || ""}
                alt={webtoon.title}
                className="aspect-[3/4] w-full object-cover"
              />
            </div>

            {/* Title & Metadata - Center-aligned on mobile */}
            <div className="flex-1 space-y-4 text-center md:text-left z-10">
              <div className="flex flex-wrap justify-center md:justify-start gap-2 items-center">
                <Badge className="bg-primary hover:bg-primary font-bold px-3 py-1 rounded-md text-[10px] sm:text-xs">
                  {webtoon.type}
                </Badge>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground bg-secondary/50 backdrop-blur-md px-3 py-1 rounded-full border border-border">
                  <User className="h-3 w-3" />
                  {webtoon.author}
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter text-foreground leading-[1.1]">
                {webtoon.title}
              </h1>

              <div className="flex items-center justify-center md:justify-start gap-4 text-xs sm:text-sm text-muted-foreground font-medium">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary/70" />
                  {webtoon.releasedAt
                    ? new Date(webtoon.releasedAt).getFullYear()
                    : "2026"}
                </div>
                <div className="h-1 w-1 rounded-full bg-border" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- CONTENT SECTION --- */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Info Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Quick Action Mobile Bar - Only shows on small screens */}
            <div className="flex flex-col sm:flex-row gap-3 md:hidden">
              <Button
                asChild
                size="lg"
                className="w-full rounded-xl h-14 font-bold shadow-lg shadow-primary/20"
              >
                <Link to={`/webtoons/${webtoon.id}#chapters`}>
                  <BookOpen className="mr-2 h-5 w-5" />
                  Read Now
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full rounded-xl h-14 font-bold"
              >
                <Link to="/">
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back
                </Link>
              </Button>
            </div>

            <section className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-6 w-1 bg-primary rounded-full" />
                <h2 className="text-lg font-bold uppercase tracking-widest text-foreground/80">
                  Story
                </h2>
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-muted-foreground max-w-3xl">
                {webtoon.description ||
                  webtoon.subtitle ||
                  "Exploring the depths of this story. Full description coming soon."}
              </p>
            </section>

            {/* Desktop Action Buttons */}
            <div className="hidden md:flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full h-12 px-10 font-bold hover:scale-105 transition-transform"
              >
                <Link to={`/webtoons/${webtoon.id}#chapters`}>
                  <BookOpen className="mr-2 h-5 w-5" />
                  Start Reading
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="rounded-full h-12 px-8 font-bold"
              >
                <Link to="/">
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  All Series
                </Link>
              </Button>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border bg-card/50 backdrop-blur-sm p-6 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                <Info className="h-4 w-4 text-primary" />
                Series Information
              </div>

              <div className="space-y-4 text-sm">
                {webtoon.genres && webtoon.genres.length > 0 ? (
                  <div className="flex flex-col gap-2 py-2 border-b border-border/50">
                    <span className="text-muted-foreground font-medium">
                      Genres
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {webtoon.genres.map((g) => (
                        <Badge
                          key={g.id}
                          variant="secondary"
                          className="font-semibold text-xs bg-primary/10 text-primary border-primary/20"
                        >
                          {g.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground font-medium">
                    Status
                  </span>
                  <Badge
                    variant="secondary"
                    className="font-bold text-primary bg-primary/10"
                  >
                    ONGOING
                  </Badge>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground font-medium">
                    Original Language
                  </span>
                  <span className="font-semibold italic">English</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- CHAPTERS SECTION --- */}
        <section
          id="chapters"
          className="mt-16 pt-10 border-t border-border/60"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold tracking-tight">Chapters</h2>
          </div>

          {!hydrated ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          ) : isAuthenticated ? (
            <>
              {chaptersQuery.isPending ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                  ))}
                </div>
              ) : chaptersQuery.isError ? (
                <Alert variant="destructive">
                  <AlertTitle>Error Loading Chapters</AlertTitle>
                  <AlertDescription>
                    {toApiClientError(chaptersQuery.error).message}
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <p className="text-muted-foreground text-sm font-medium mb-6">
                    {pagination?.total ?? 0} total chapters available
                  </p>
                  <div className="grid gap-3">
                    {chapters.map((chapter) => (
                      <Link
                        key={chapter.id}
                        to={`/webtoons/${webtoonId}/chapters/${chapter.id}/read`}
                        className="group relative flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/50 hover:bg-primary/[0.02] transition-all active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-4 sm:gap-6">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted group-hover:bg-primary/10 transition-colors">
                            <span className="text-sm font-black text-foreground group-hover:text-primary">
                              {chapter.number}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-bold text-base sm:text-lg tracking-tight text-foreground group-hover:text-primary transition-colors">
                              {chapter.title || `Chapter ${chapter.number}`}
                            </h3>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                {chapter.totalPages} pages
                              </span>
                              <span className="h-1 w-1 rounded-full bg-border" />
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Updated recently
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge
                            variant="secondary"
                            className="hidden sm:flex font-bold uppercase tracking-tighter text-[10px]"
                          >
                            Free
                          </Badge>
                          <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-all">
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                  {chapters.length === 0 && (
                    <div className="text-center py-20 border-2 border-dashed rounded-3xl">
                      <p className="text-muted-foreground font-medium">
                        No chapters found in this series yet.
                      </p>
                    </div>
                  )}
                  {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-6">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full font-bold px-4"
                        onClick={() => setPage(currentPage - 1)}
                        disabled={!pagination.hasPrevPage}
                      >
                        Previous
                      </Button>
                      <div className="flex items-center gap-1 px-4 py-1.5 rounded-full bg-muted/50 border text-xs font-black">
                        <span className="text-primary">{pagination.page}</span>
                        <span className="opacity-40">/</span>
                        <span>{pagination.totalPages}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full font-bold px-4 text-primary"
                        onClick={() => setPage(currentPage + 1)}
                        disabled={!pagination.hasNextPage}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-border/50 bg-muted/30 p-8 sm:p-12 text-center space-y-6">
              <p className="text-muted-foreground font-medium max-w-md mx-auto">
                Sign in to view and read all chapters in this series.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button asChild size="lg" className="rounded-full font-bold">
                  <Link to={`/login?redirect=${redirectUrl}`}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Log in
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-full font-bold"
                >
                  <Link to={`/register?redirect=${redirectUrl}`}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Sign up
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

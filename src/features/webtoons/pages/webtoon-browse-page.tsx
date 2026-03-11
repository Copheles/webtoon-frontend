import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WebtoonCard } from "@/features/webtoons/components/webtoon-card";
import {
  WebtoonFilters,
  type BrowseFiltersState,
} from "@/features/webtoons/components/webtoon-filters";
import { useWebtoonsQuery } from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

const DEFAULT_FILTERS: BrowseFiltersState = {
  q: "",
  type: "",
  genreId: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return parsed;
}

function parseFilters(searchParams: URLSearchParams): BrowseFiltersState {
  const sortBy = searchParams.get("sortBy");
  const sortOrder = searchParams.get("sortOrder");
  const type = searchParams.get("type");
  const genreId = searchParams.get("genreId") ?? "";

  return {
    q: searchParams.get("q") ?? "",
    type:
      type === "BOYLOVE" || type === "GIRLLOVE" || type === "NORMAL"
        ? type
        : "",
    genreId,
    sortBy:
      sortBy === "createdAt" ||
      sortBy === "updatedAt" ||
      sortBy === "title" ||
      sortBy === "releasedAt"
        ? sortBy
        : "createdAt",
    sortOrder: sortOrder === "asc" || sortOrder === "desc" ? sortOrder : "desc",
  };
}

function buildSearchParams(
  filters: BrowseFiltersState,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.type) params.set("type", filters.type);
  if (filters.genreId) params.set("genreId", filters.genreId);
  if (filters.sortBy !== "createdAt") params.set("sortBy", filters.sortBy);
  if (filters.sortOrder !== "desc") params.set("sortOrder", filters.sortOrder);
  if (page > 1) params.set("page", String(page));

  return params;
}

function getPageWindow(
  current: number,
  total: number,
  windowSize = 5,
): number[] {
  if (total <= 0) return [];
  const half = Math.floor(windowSize / 2);
  let start = Math.max(1, current - half);
  let end = Math.min(total, start + windowSize - 1);
  if (end - start + 1 < windowSize) {
    start = Math.max(1, end - windowSize + 1);
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function WebtoonBrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedFilters = useMemo(
    () => parseFilters(searchParams),
    [searchParams],
  );
  const currentPage = parsePositiveInt(searchParams.get("page"), 1);
  const [draftFilters, setDraftFilters] =
    useState<BrowseFiltersState>(parsedFilters);

  useEffect(() => {
    setDraftFilters(parsedFilters);
  }, [parsedFilters]);

  const webtoonsQuery = useWebtoonsQuery({
    page: currentPage,
    limit: 10,
    q: parsedFilters.q || undefined,
    type: parsedFilters.type || undefined,
    genreId: parsedFilters.genreId || undefined,
    sortBy: parsedFilters.sortBy,
    sortOrder: parsedFilters.sortOrder,
  });

  const handleApplyFilters = () =>
    setSearchParams(buildSearchParams(draftFilters, 1));
  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setSearchParams(new URLSearchParams());
  };
  const handlePageChange = (page: number) =>
    setSearchParams(buildSearchParams(parsedFilters, page));

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <div className="border-b bg-muted/20 pb-12 pt-16">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Explore <span className="text-primary">Webtoons</span>
          </h1>
          <p className="mt-4 mx-auto max-w-xl text-lg text-muted-foreground">
            Your gateway to thousands of stories. Filter by genre, date, or
            popularity.
          </p>

          {/* Integrated Filter Bar */}
          <div className="mt-10 mx-auto max-w-4xl">
            <WebtoonFilters
              value={draftFilters}
              onChange={setDraftFilters}
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-12">
        {/* Loading State */}
        {webtoonsQuery.isPending && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }, (_, idx) => (
              <div key={idx} className="space-y-3">
                <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
                <Skeleton className="h-4 max-w-[66%] rounded-full" />
                <Skeleton className="h-3 max-w-[33%] rounded-full" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {webtoonsQuery.isError && (
          <Alert variant="destructive" className="mx-auto max-w-md rounded-2xl">
            <AlertTitle>Network Error</AlertTitle>
            <AlertDescription>
              {toApiClientError(webtoonsQuery.error).message}
            </AlertDescription>
          </Alert>
        )}

        {/* Content Section */}
        {webtoonsQuery.data && (
          <div className="space-y-16">
            {webtoonsQuery.data.webtoons.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {webtoonsQuery.data.webtoons.map((webtoon) => (
                  <WebtoonCard key={webtoon.id} webtoon={webtoon} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="rounded-full bg-muted p-6 mb-4">
                  <SearchX className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <h2 className="text-xl font-semibold">No results found</h2>
                <p className="text-muted-foreground mt-1">
                  Try adjusting your filters to find what you're looking for.
                </p>
                <Button
                  variant="link"
                  onClick={handleResetFilters}
                  className="mt-2"
                >
                  Clear search
                </Button>
              </div>
            )}

            {/* Clean Pagination */}
            <div className="flex flex-col items-center gap-6 border-t pt-10">
              <div className="flex flex-col items-center gap-6 border-t border-border/50 pt-12 pb-8">
                <nav
                  role="navigation"
                  aria-label="Pagination"
                  className="flex items-center gap-1 sm:gap-2"
                >
                  {(() => {
                    const pagination = webtoonsQuery.data.pagination;
                    const totalPages = pagination.totalPages;
                    const hasPrevPage =
                      pagination.hasPrevPage ?? currentPage > 1;
                    const hasNextPage =
                      pagination.hasNextPage ?? currentPage < totalPages;
                    const pageWindow = getPageWindow(
                      currentPage,
                      totalPages,
                      5,
                    );

                    return (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-10 px-3 rounded-full hover:bg-muted transition-colors"
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={!hasPrevPage}
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          <span className="hidden sm:inline">Prev</span>
                        </Button>

                        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/40">
                          {pageWindow.map((pageNum) => {
                            const isActive = pageNum === currentPage;
                            return (
                              <Button
                                key={pageNum}
                                variant={isActive ? "default" : "ghost"}
                                size="icon"
                                className={`h-8 w-8 rounded-full text-xs font-bold transition-all ${
                                  isActive
                                    ? "shadow-md shadow-primary/20 scale-110"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                                onClick={() => handlePageChange(pageNum)}
                              >
                                {pageNum}
                              </Button>
                            );
                          })}
                          {totalPages > 5 &&
                            pageWindow[pageWindow.length - 1] < totalPages && (
                              <span className="px-2 text-muted-foreground select-none">
                                ...
                              </span>
                            )}
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-10 px-3 rounded-full hover:bg-muted transition-colors"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={!hasNextPage}
                        >
                          <span className="hidden sm:inline">Next</span>
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </>
                    );
                  })()}
                </nav>

                {/* Status Indicator */}
                <div className="flex items-center gap-3">
                  <div className="h-1 w-1 rounded-full bg-border" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60">
                    Page {webtoonsQuery.data.pagination.page} of{" "}
                    {webtoonsQuery.data.pagination.totalPages}
                  </p>
                  <div className="h-1 w-1 rounded-full bg-border" />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  WebtoonFilters,
  type BrowseFiltersState,
} from "@/features/webtoons/components/webtoon-filters";
import { WebtoonCard } from "@/features/webtoons/components/webtoon-card";
import { useWebtoonsQuery } from "@/features/webtoons/webtoons.hooks";
import { toApiClientError } from "@/lib/api-client";

const DEFAULT_FILTERS: BrowseFiltersState = {
  q: "",
  type: "",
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

  return {
    q: searchParams.get("q") ?? "",
    type: type === "BOYLOVE" || type === "GIRLLOVE" || type === "NORMAL" ? type : "",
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

function buildSearchParams(filters: BrowseFiltersState, page: number): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.type) params.set("type", filters.type);
  if (filters.sortBy !== "createdAt") params.set("sortBy", filters.sortBy);
  if (filters.sortOrder !== "desc") params.set("sortOrder", filters.sortOrder);
  if (page > 1) params.set("page", String(page));

  return params;
}

export function WebtoonBrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedFilters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const currentPage = parsePositiveInt(searchParams.get("page"), 1);
  const [draftFilters, setDraftFilters] = useState<BrowseFiltersState>(parsedFilters);

  useEffect(() => {
    setDraftFilters(parsedFilters);
  }, [parsedFilters]);

  const webtoonsQuery = useWebtoonsQuery({
    page: currentPage,
    limit: 12,
    q: parsedFilters.q || undefined,
    type: parsedFilters.type || undefined,
    sortBy: parsedFilters.sortBy,
    sortOrder: parsedFilters.sortOrder,
  });

  const handleApplyFilters = () => {
    setSearchParams(buildSearchParams(draftFilters, 1));
  };

  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (page: number) => {
    setSearchParams(buildSearchParams(parsedFilters, page));
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Discover Webtoons</h1>
        <p className="text-sm text-muted-foreground">
          Everyone can browse titles and filters. Login is required to open chapter reading.
        </p>
      </section>

      <WebtoonFilters
        value={draftFilters}
        onChange={setDraftFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      {webtoonsQuery.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, idx) => (
            <Skeleton key={idx} className="h-80 w-full" />
          ))}
        </div>
      )}

      {webtoonsQuery.isError && (
        <Alert className="border-destructive/50 bg-destructive/5">
          <AlertTitle>Could not load webtoons</AlertTitle>
          <AlertDescription>{toApiClientError(webtoonsQuery.error).message}</AlertDescription>
        </Alert>
      )}

      {webtoonsQuery.data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {webtoonsQuery.data.webtoons.map((webtoon) => (
              <WebtoonCard key={webtoon.id} webtoon={webtoon} />
            ))}
          </div>

          {webtoonsQuery.data.webtoons.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No webtoons matched your current filters.
            </p>
          )}

          <div className="flex items-center justify-between rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">
              Page {webtoonsQuery.data.pagination.page} of {webtoonsQuery.data.pagination.totalPages} (
              {webtoonsQuery.data.pagination.total} results)
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!webtoonsQuery.data.pagination.hasPrevPage}
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!webtoonsQuery.data.pagination.hasNextPage}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

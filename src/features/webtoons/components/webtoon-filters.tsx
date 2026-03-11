import { Search, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGenresQuery } from "@/features/genres/genres.hooks";
import type { WebtoonType } from "@/types/webtoon";

export type BrowseFiltersState = {
  q: string;
  type: "" | WebtoonType;
  genreId: string;
  sortBy: "createdAt" | "updatedAt" | "title" | "releasedAt";
  sortOrder: "asc" | "desc";
};

type WebtoonFiltersProps = {
  value: BrowseFiltersState;
  onChange: (nextValue: BrowseFiltersState) => void;
  onApply: () => void;
  onReset: () => void;
};

export function WebtoonFilters({
  value,
  onChange,
  onApply,
  onReset,
}: WebtoonFiltersProps) {
  const genresQuery = useGenresQuery();
  const genres = genresQuery.data?.genres ?? [];
  const hasActiveFilters =
    value.q || value.type || value.genreId || value.sortBy !== "createdAt";

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-col md:flex-row items-center gap-3">
        {/* Search - Primary Action */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            value={value.q}
            onChange={(e) => onChange({ ...value, q: e.target.value })}
            placeholder="Search titles or authors..."
            className="h-11 pl-10 pr-10 bg-muted/40 border-none rounded-full focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
          />
          {value.q && (
            <button
              onClick={() => onChange({ ...value, q: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filter Group */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Select
            value={value.type || "__all__"}
            onValueChange={(val) =>
              onChange({
                ...value,
                type: (val === "__all__" ? "" : val) as BrowseFiltersState["type"],
              })
            }
          >
            <SelectTrigger className="h-11 w-full md:w-[140px] rounded-full bg-background border-border/50 shadow-sm capitalize">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="bg-background border shadow-lg">
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="NORMAL">Normal</SelectItem>
              <SelectItem value="BOYLOVE">Boy Love</SelectItem>
              <SelectItem value="GIRLLOVE">Girl Love</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={value.genreId || "__all__"}
            onValueChange={(val) =>
              onChange({ ...value, genreId: val === "__all__" ? "" : val })
            }
          >
            <SelectTrigger className="h-11 w-full md:w-[140px] rounded-full bg-background border-border/50 shadow-sm">
              <SelectValue placeholder="Genre" />
            </SelectTrigger>
            <SelectContent className="bg-background border shadow-lg">
              <SelectItem value="__all__">All Genres</SelectItem>
              {genres.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={value.sortBy}
            onValueChange={(val) =>
              onChange({
                ...value,
                sortBy: val as BrowseFiltersState["sortBy"],
              })
            }
          >
            <SelectTrigger className="h-11 w-full md:w-[140px] rounded-full bg-background border-border/50 shadow-sm">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent className="bg-background border shadow-lg">
              <SelectItem value="createdAt">Newest</SelectItem>
              <SelectItem value="updatedAt">Updated</SelectItem>
              <SelectItem value="title">Alphabetical</SelectItem>
              <SelectItem value="releasedAt">Release Date</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={onApply}
            className="h-11 rounded-full px-6 shadow-md hover:shadow-lg transition-all"
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-[11px] h-7 uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <RotateCcw className="mr-2 h-3 w-3" />
            Reset all settings
          </Button>
        </div>
      )}
    </div>
  );
}

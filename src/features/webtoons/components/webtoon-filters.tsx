import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { WebtoonType } from "@/types/webtoon";

export type BrowseFiltersState = {
  q: string;
  type: "" | WebtoonType;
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
  return (
    <section className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <label className="md:col-span-2">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            Search
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={value.q}
              onChange={(event) => onChange({ ...value, q: event.target.value })}
              placeholder="Title, subtitle, author..."
              className="pl-8"
            />
          </div>
        </label>

        <label>
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Type</span>
          <Select
            value={value.type}
            onChange={(event) =>
              onChange({ ...value, type: event.target.value as BrowseFiltersState["type"] })
            }
          >
            <option value="">All types</option>
            <option value="NORMAL">Normal</option>
            <option value="BOYLOVE">Boy Love</option>
            <option value="GIRLLOVE">Girl Love</option>
          </Select>
        </label>

        <label>
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Sort</span>
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={value.sortBy}
              onChange={(event) =>
                onChange({
                  ...value,
                  sortBy: event.target.value as BrowseFiltersState["sortBy"],
                })
              }
            >
              <option value="createdAt">Created</option>
              <option value="updatedAt">Updated</option>
              <option value="title">Title</option>
              <option value="releasedAt">Released</option>
            </Select>
            <Select
              value={value.sortOrder}
              onChange={(event) =>
                onChange({
                  ...value,
                  sortOrder: event.target.value as BrowseFiltersState["sortOrder"],
                })
              }
            >
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </Select>
          </div>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={onApply}>
          Apply filters
        </Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Reset
        </Button>
      </div>
    </section>
  );
}

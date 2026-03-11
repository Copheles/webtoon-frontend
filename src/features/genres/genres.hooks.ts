import { useQuery } from "@tanstack/react-query";
import { fetchGenres } from "@/features/genres/genres.api";
import { genreKeys } from "@/features/genres/genres.keys";

export function useGenresQuery() {
  return useQuery({
    queryKey: genreKeys.all,
    queryFn: fetchGenres,
  });
}

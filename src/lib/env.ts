export const env = {
  apiUrl:
    typeof import.meta.env.VITE_API_URL === "string" &&
    import.meta.env.VITE_API_URL.length > 0
      ? import.meta.env.VITE_API_URL
      : "http://localhost:8787/api/v1",
} as const;

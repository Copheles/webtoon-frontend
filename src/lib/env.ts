/**
 * @file env.ts
 * @description Reader frontend အတွက် environment variables
 * VITE_API_URL သတ်မှတ်ထားပါက ထို URL သုံးသည်၊ မဟုတ်ပါက dev/prod အလိုက် default သုံးသည်
 */
const DEFAULT_DEV_API = "http://localhost:8787/api/v1";
const DEFAULT_PROD_API = "https://webtoon-backend.copheles98.workers.dev/api/v1";

/** API base URL - .env မှ VITE_API_URL သတ်မှတ်နိုင်သည် */
export const env = {
  apiUrl:
    typeof import.meta.env.VITE_API_URL === "string" &&
    import.meta.env.VITE_API_URL.length > 0
      ? import.meta.env.VITE_API_URL
      : import.meta.env.PROD
        ? DEFAULT_PROD_API
        : DEFAULT_DEV_API,
} as const;

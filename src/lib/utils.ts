/**
 * @file utils.ts
 * @description အသုံးများသော utility များ
 * cn() - Tailwind CSS class များကို ပေါင်းစပ်ခြင်း၊ conflict ဖြစ်ပါက နောက်ဆုံး class ကို ယူသည်
 */
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** class names များကို ပေါင်းပြီး tailwind-merge ဖြင့် conflict ဖြေရှင်းသည် */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

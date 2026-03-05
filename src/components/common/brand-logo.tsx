import darkLogo from "@/assets/branding/webtoon-dark.png";
import lightLogo from "@/assets/branding/webtoon-light.png";
import { useTheme } from "@/app/theme-provider";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
};

export function BrandLogo({ className }: BrandLogoProps) {
  const { theme } = useTheme();

  return (
    <img
      src={theme === "dark" ? darkLogo : lightLogo}
      alt="Blue Sky MMW"
      className={cn("h-14 w-auto rounded-lg object-contain", className)}
      loading="lazy"
    />
  );
}

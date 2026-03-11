import { useEffect, useState } from "react";

type AuthImageProps = {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  /** Use "dark" for dark backgrounds (e.g. reader) */
  variant?: "default" | "dark";
};

/**
 * Fetches an image with credentials (cookies) and displays it via blob URL.
 * Use when the image URL requires authentication and <img> would not send cookies (cross-origin).
 */
const placeholderClasses = {
  default: "border-dashed border-border bg-muted/30 text-muted-foreground",
  dark: "border-white/20 bg-white/10 text-white/70",
};

export function AuthImage({ src, alt, className, loading = "lazy", variant = "default" }: AuthImageProps) {
  const placeholder = placeholderClasses[variant];
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let revoked = false;

    fetch(src, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load image");
        return res.blob();
      })
      .then((blob) => {
        if (revoked) return;
        setBlobUrl(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (!revoked) setError(true);
      });

    return () => {
      revoked = true;
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [src]);

  if (error) {
    return (
      <div
        className={`flex min-h-[200px] items-center justify-center rounded-md border ${placeholder} ${className ?? ""}`}
      >
        <span className="text-sm">Failed to load image</span>
      </div>
    );
  }

  if (!blobUrl) {
    return (
      <div
        className={`flex min-h-[200px] animate-pulse items-center justify-center rounded-md border ${placeholder} ${className ?? ""}`}
      >
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <img
      src={blobUrl}
      alt={alt}
      className={className}
      loading={loading}
    />
  );
}

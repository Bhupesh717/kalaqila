import Image from "next/image";

type BlogCoverImageProps = {
  src: string;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
};

function canOptimizeWithNextImage(src: string): boolean {
  // Bundled static files from /public (excluding proxied /uploads and /storage paths)
  if (
    src.startsWith("/") &&
    !src.startsWith("//") &&
    !src.startsWith("/uploads/") &&
    !src.startsWith("/storage/")
  ) {
    return true;
  }

  // Public HTTPS remote images (e.g. https://api.kalaqila.in/storage/...) optimize to AVIF/WebP via Next.js
  if (/^https:\/\//i.test(src)) {
    return true;
  }

  return false;
}

export function BlogCoverImage({
  src,
  alt,
  sizes,
  preload = false,
  className = "object-cover object-center",
}: BlogCoverImageProps) {
  const safeSrc = src.trim() || "/hero-ethnic-wear.png";

  if (!canOptimizeWithNextImage(safeSrc)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt}
        loading={preload ? "eager" : "lazy"}
        decoding={preload ? "sync" : "async"}
        fetchPriority={preload ? "high" : undefined}
        className={`absolute inset-0 size-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={safeSrc}
      alt={alt}
      fill
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      sizes={sizes}
      className={className}
    />
  );
}

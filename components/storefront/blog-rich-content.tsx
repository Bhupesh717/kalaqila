import { linkFirstBrandMention, sanitizeBlogHtml } from "@/src/lib/store/blog";

export function BlogRichContent({
  html,
  className = "",
}: {
  html: string;
  className?: string;
}) {
  const sanitized = linkFirstBrandMention(sanitizeBlogHtml(html));

  return (
    <div
      className={`blog-rich-content ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}


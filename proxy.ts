import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Serves a token-efficient Markdown representation ONLY when an agent explicitly
 * requests `Accept: text/markdown` (or `text/x-markdown`) without preferring HTML.
 * Normal browser traffic bypasses this untouched.
 */
export function proxy(request: NextRequest) {
  const accept = (request.headers.get("accept") || "").toLowerCase();
  const wantsMarkdown =
    (accept.includes("text/markdown") || accept.includes("text/x-markdown")) &&
    !accept.includes("text/html");

  if (!wantsMarkdown) {
    return NextResponse.next();
  }

  const target = new URL("/api/markdown", request.url);
  target.searchParams.set("path", request.nextUrl.pathname || "/");
  return NextResponse.rewrite(target);
}

export const config = {
  matcher: [
    "/",
    "/about",
    "/faq",
    "/contact",
    "/collection",
    "/blog",
    "/privacy",
    "/terms",
    "/shipping",
  ],
};

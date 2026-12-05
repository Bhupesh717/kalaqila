/** Escapes `<` characters inside JSON strings to prevent script tag termination. */
function serializeJsonLd(data: Record<string, unknown> | Array<Record<string, unknown>>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Renders structured Schema.org JSON-LD safely inside App Router pages without dangerouslySetInnerHTML. */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  return <script type="application/ld+json">{serializeJsonLd(data)}</script>;
}

/** Rewrite a local photo path to the WebP file the site now serves. Remote URLs stay unchanged. */
export function asLocalWebp(src: string): string {
  if (!src.startsWith("/images")) return src;
  return src.replace(/\.(jpe?g|png)$/i, ".webp");
}

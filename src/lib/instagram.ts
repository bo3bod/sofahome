/** Accepts any Instagram profile input (full URL, instagr.am, @handle, plain username) and returns a canonical profile URL. */
export function normalizeInstagramProfile(input: string): string {
  const v = (input ?? "").trim();
  if (!v) return "";
  const m = v.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/([A-Za-z0-9._]+)/i);
  const handle = m ? m[1] : v.replace(/^@/, "").replace(/\s+/g, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) return v.startsWith("http") ? v : `https://${v}`;
  return `https://www.instagram.com/${handle}/`;
}

/** Extracts a canonical post/reel URL from any Instagram post link, or null when it isn't one. */
export function instagramPostUrl(input: string): string | null {
  const m = (input ?? "").trim().match(/instagr(?:am\.com|\.am)\/(?:[A-Za-z0-9._]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
  if (!m) return null;
  const kind = m[1].toLowerCase() === "reels" ? "reel" : m[1].toLowerCase();
  return `https://www.instagram.com/${kind}/${m[2]}/`;
}

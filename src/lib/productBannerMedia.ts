import type { FabricColor, Media } from "./data";

/** Only an explicitly assigned color image belongs in the video/banner block. */
export function productBannerMedia(productMedia: Media[], color?: FabricColor): Media[] {
  const videos: Media[] = [...productMedia.filter((m) => m.type === "video"),
    ...(color?.images ?? []).filter((url) => /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url)).map((url) => ({ url, type: "video" as const }))];
  const image: Media[] = color?.banner_image_url ? [{ url: color.banner_image_url, type: "image" }] : [];
  return Array.from(new Map([...image, ...videos].map((m) => [m.url, m])).values());
}
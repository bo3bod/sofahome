type ImageAsset = { url: string };
type ImageVersions = { display?: string; thumb?: string };

const assets = import.meta.glob<ImageAsset>("../assets/storefront/*.asset.json", { eager: true, import: "default" });
import imageIndex from "./storefrontImageIndex.json";

const versions: Record<string, ImageVersions> = {};
for (const [path, entries] of Object.entries(imageIndex)) {
  const resolved: ImageVersions = {};
  for (const [variant, pointer] of Object.entries(entries)) {
    const asset = assets[pointer.replace("src/", "../")];
    if (asset && (variant === "display" || variant === "thumb")) resolved[variant] = asset.url;
  }
  versions[path] = resolved;
}

export function storefrontImage(source: string, thumbnail = false) {
  try {
    const url = new URL(source);
    if (url.protocol !== "https:" || !url.pathname.startsWith("/storage/v1/object/sign/media/")) return source;
    const entry = versions[url.pathname];
    return (thumbnail ? entry?.thumb ?? entry?.display : entry?.display) ?? source;
  } catch {
    return source;
  }
}
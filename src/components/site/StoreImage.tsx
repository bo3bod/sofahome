import { useState, type ImgHTMLAttributes } from "react";
import { storefrontImage } from "@/lib/storefrontImages";

type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string; thumbnail?: boolean };

/** Optimized public display copies; original is retained as a network-error fallback. */
export function StoreImage({ src, thumbnail = false, onError, decoding = "async", ...props }: Props) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const optimized = failedSource === src ? src : storefrontImage(src, thumbnail);
  return <img {...props} src={optimized} decoding={decoding} onError={(event) => {
    if (optimized !== src) setFailedSource(src);
    else onError?.(event);
  }} />;
}
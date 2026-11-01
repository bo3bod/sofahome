import { z } from "zod";

export const MAX_REVIEW_PHOTOS = 4;
export const reviewPhotoUploadSchema = z.object({
  product_id: z.string().uuid(),
  photos: z.array(z.object({
    type: z.literal("image/jpeg"),
    data: z.string().min(4).max(2_800_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  })).min(1).max(MAX_REVIEW_PHOTOS),
});

export async function prepareReviewPhoto(file: File) {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw new Error("Image non prise en charge");
  const image = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Impossible de préparer la photo");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const preview = canvas.toDataURL("image/jpeg", 0.82);
    const data = preview.split(",")[1];
    if (!data || data.length > 2_800_000) throw new Error("Photo trop volumineuse");
    return { data, type: "image/jpeg" as const, preview };
  } finally {
    image.close();
  }
}
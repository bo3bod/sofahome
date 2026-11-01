import { createServerFn } from "@tanstack/react-start";
import { reviewPhotoUploadSchema } from "./reviewPhotos";

/** Narrow public upload: only bounded JPEG photos for an active product; no bucket access is exposed. */
export const uploadReviewPhotos = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => reviewPhotoUploadSchema.parse(input))
  .handler(async ({ data }) => {
    const binaries = data.photos.map((photo) => {
      const bytes = Uint8Array.from(atob(photo.data), (c) => c.charCodeAt(0));
      if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255) throw new Error("Image non prise en charge");
      return bytes;
    });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product, error } = await supabaseAdmin.from("products").select("id").eq("id", data.product_id).eq("active", true).maybeSingle();
    if (error || !product) throw new Error("Produit introuvable");
    const paths: string[] = [];
    const photos: { url: string }[] = [];
    try {
      for (const bytes of binaries) {
        const path = `reviews/products/${product.id}/${crypto.randomUUID()}.jpeg`;
        const { error: uploadError } = await supabaseAdmin.storage.from("media").upload(path, bytes, { contentType: "image/jpeg", upsert: false });
        if (uploadError) throw new Error("Impossible d’envoyer les photos. Réessayez.");
        paths.push(path);
        const { data: signed, error: signError } = await supabaseAdmin.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
        if (signError || !signed?.signedUrl) throw new Error("Impossible de préparer les photos. Réessayez.");
        photos.push({ url: signed.signedUrl });
      }
      return photos;
    } catch (error) {
      if (paths.length) await supabaseAdmin.storage.from("media").remove(paths);
      throw error;
    }
  });
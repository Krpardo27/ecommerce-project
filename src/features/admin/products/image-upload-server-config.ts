import { productCloudName } from "@/src/features/products/product-images";
import type { ImageUploadConfig } from "./image-upload-config";

export function getImageUploadConfig(): ImageUploadConfig | null {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    CLOUDINARY_FOLDER_MODE,
    CLOUDINARY_SIGNED_UPLOAD_PRESET,
  } = process.env;
  if (
    CLOUDINARY_CLOUD_NAME !== productCloudName ||
    !CLOUDINARY_API_KEY ||
    !CLOUDINARY_API_SECRET
  )
    return null;
  return {
    apiKey: CLOUDINARY_API_KEY,
    fixedFolders: CLOUDINARY_FOLDER_MODE === "fixed",
    preset: CLOUDINARY_SIGNED_UPLOAD_PRESET?.trim() ?? "",
  };
}

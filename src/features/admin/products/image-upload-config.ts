import { productCloudFolder } from "@/src/features/products/product-images";

export type ImageUploadConfig = {
  apiKey: string;
  fixedFolders: boolean;
  preset: string;
};

export function productImageDestination(
  slug: string,
  id: string,
  fixedFolders: boolean,
) {
  const folder = `${productCloudFolder}/${slug}`;
  return fixedFolders
    ? { folder, publicId: id }
    : { asset_folder: folder, publicId: `${folder}/${id}` };
}

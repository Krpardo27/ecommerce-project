export const productCloudName = "kpardo-cloud";
export const productCloudFolder = "ecommerce-products";
export const maxProductImages = 5;
export const maxImageBytes = 5 * 1024 * 1024;

export const productCloudPath = `/${productCloudName}/image/upload/`;
const cloudPrefix = `https://res.cloudinary.com${productCloudPath}`;
const cloudAsset =
  /^v\d+\/ecommerce-products\/(?:([a-z0-9]+(?:-[a-z0-9]+)*)\/)?[a-f0-9-]+\.(?:jpe?g|png|webp)$/;

export function isProductImageFolder(slug: string) {
  return slug.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function cloudMatch(src: string) {
  return src.startsWith(cloudPrefix)
    ? cloudAsset.exec(src.slice(cloudPrefix.length))
    : null;
}

export function productImageFolder(src: string) {
  return cloudMatch(src)?.[1];
}

export function isProductImage(src: string) {
  return (
    /^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(
      src,
    ) || Boolean(cloudMatch(src))
  );
}

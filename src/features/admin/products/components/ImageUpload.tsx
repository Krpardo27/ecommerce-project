"use client";

import { useId, useState } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { TbPhotoPlus } from "react-icons/tb";
import ProductImage from "@/src/features/products/components/ProductImage";
import {
  isProductImage,
  maxImageBytes,
  maxProductImages,
  productCloudName,
  productImageFolder,
} from "@/src/features/products/product-images";
import {
  productImageDestination,
  type ImageUploadConfig,
} from "../image-upload-config";
import FormErrors from "./FormErrors";
import { formControlClass } from "./FormInput";

export default function ImageUpload({
  images,
  productSlug,
  config,
  onChange,
  onUploading,
  error,
}: {
  images: string[];
  productSlug: string;
  config: ImageUploadConfig | null;
  onChange: (images: string[]) => void;
  onUploading: (uploading: boolean) => void;
  error?: string;
}) {
  const id = useId();
  const [path, setPath] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [assetId, setAssetId] = useState(() => crypto.randomUUID());
  const full = images.length >= maxProductImages;

  function addLocal() {
    const url = path.trim();
    if (!url.startsWith("/images/") || !isProductImage(url))
      return setMessage("Introduce una ruta válida dentro de /images/.");
    if (images.includes(url))
      return setMessage("Esa imagen ya está en la galería.");
    onChange([...images, url]);
    setPath("");
    setMessage("");
  }

  function updateUploading(value: boolean) {
    setUploading(value);
    onUploading(value);
  }

  return (
    <div className="space-y-3" role="group" aria-label="Imágenes del producto">
      <input type="hidden" name="image" value={images[0] ?? ""} />
      <input
        type="hidden"
        name="gallery"
        value={JSON.stringify(images.slice(1))}
      />
      <p className="text-sm text-zinc-600">
        {images.length} de {maxProductImages} imágenes. JPG, PNG o WebP, hasta 5
        MB por archivo.
      </p>
      {!!images.length && (
        <ul className="grid grid-cols-2 gap-2">
          {images.map((url, index) => (
            <li
              key={url}
              className="min-w-0 rounded-lg border border-zinc-200 p-2 text-sm"
            >
              <div className="relative aspect-square">
                <ProductImage
                  src={url}
                  alt={`Imagen ${index + 1}`}
                  sizes="160px"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3">
                {index === 0 ? (
                  <strong>Portada</strong>
                ) : (
                  <button
                    type="button"
                    disabled={uploading}
                    className="min-h-11 underline"
                    onClick={() =>
                      onChange([url, ...images.filter((item) => item !== url)])
                    }
                  >
                    Usar como portada
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  aria-label={`Quitar imagen ${index + 1}`}
                  className="min-h-11 text-red-800 underline"
                  onClick={() =>
                    onChange(images.filter((item) => item !== url))
                  }
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {config && productSlug && (!full || uploading) && (
        <CldUploadWidget
          key={`${productSlug}-${assetId}`}
          config={{
            cloud: { cloudName: productCloudName, apiKey: config.apiKey },
          }}
          signatureEndpoint={`/api/admin/product-images?${new URLSearchParams({ product: productSlug })}`}
          options={{
            ...productImageDestination(
              productSlug,
              assetId,
              config.fixedFolders,
            ),
            uploadPreset: config.preset || undefined,
            sources: ["local"],
            multiple: false,
            maxFiles: 1,
            resourceType: "image",
            clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
            maxImageFileSize: maxImageBytes,
            language: "es",
          }}
          onOpen={() => {
            setMessage("");
            updateUploading(true);
          }}
          onClose={() => {
            updateUploading(false);
            setAssetId(crypto.randomUUID());
          }}
          onError={() =>
            setMessage(
              "Cloudinary no pudo subir la imagen. Revisa el archivo o vuelve a intentarlo.",
            )
          }
          onSuccess={({ info }, { close }) => {
            if (
              !info ||
              typeof info !== "object" ||
              typeof info.secure_url !== "string" ||
              productImageFolder(info.secure_url) !== productSlug ||
              typeof info.bytes !== "number" ||
              info.bytes <= 0 ||
              info.bytes > maxImageBytes
            ) {
              setMessage(
                "La imagen no cumple los requisitos de tamaño, formato o carpeta.",
              );
            } else if (!full && !images.includes(info.secure_url)) {
              onChange([...images, info.secure_url]);
            }
            close();
          }}
        >
          {({ open, isLoading }) => (
            <button
              type="button"
              disabled={isLoading || uploading || full}
              onClick={() => open()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-3 text-sm font-semibold disabled:opacity-60"
            >
              <TbPhotoPlus aria-hidden="true" />{" "}
              {isLoading ? "Cargando selector…" : "Subir imagen"}
            </button>
          )}
        </CldUploadWidget>
      )}
      {!config && (
        <p className="text-sm text-zinc-600">
          Cloudinary no está configurado. Puedes usar una imagen local.
        </p>
      )}
      {!productSlug && (
        <p className="text-sm text-zinc-600">
          Escribe el nombre del producto antes de subir imágenes.
        </p>
      )}
      <p role="status" className="text-sm text-zinc-600">
        {uploading ? "Selector de imágenes abierto…" : ""}
      </p>
      <label htmlFor={id} className="block text-sm font-medium">
        O usa una imagen local
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          className={`${formControlClass} min-w-0 flex-1`}
          value={path}
          disabled={uploading || full}
          placeholder="/images/producto.png"
          onChange={(event) => setPath(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addLocal();
            }
          }}
        />
        <button
          type="button"
          disabled={uploading || full || !path.trim()}
          onClick={addLocal}
          className="min-h-11 rounded-lg border border-zinc-300 px-3 text-sm disabled:opacity-60"
        >
          Agregar
        </button>
      </div>
      {(error || message) && <FormErrors>{message || error}</FormErrors>}
    </div>
  );
}

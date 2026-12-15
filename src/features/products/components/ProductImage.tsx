"use client";

import Image from "next/image";
import { useState } from "react";
import { FiImage } from "react-icons/fi";
import { isProductImage } from "../product-images";

export default function ProductImage({
  src,
  alt,
  sizes,
  loading,
  className = "p-4",
}: {
  src: string;
  alt: string;
  sizes: string;
  loading?: "eager" | "lazy";
  className?: string;
}) {
  const [failed, setFailed] = useState("");
  if (!isProductImage(src) || failed === src)
    return (
      <span
        aria-hidden={alt === "" || undefined}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-100 px-1 text-center text-xs text-neutral-600"
      >
        <FiImage aria-hidden="true" className="size-5" />
        Sin imagen{alt && <span className="sr-only">: {alt}</span>}
      </span>
    );
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={loading}
      className={`object-contain ${className}`}
      onError={() => setFailed(src)}
    />
  );
}

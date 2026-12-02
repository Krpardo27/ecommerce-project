"use client";

import Image from "next/image";
import { useState } from "react";
import { FiImage } from "react-icons/fi";

export function isLocalImage(src: string) {
  return /^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif)$/i.test(src);
}

export default function ProductImage({
  src,
  alt,
  sizes,
  loading,
}: {
  src: string;
  alt: string;
  sizes: string;
  loading?: "eager" | "lazy";
}) {
  const [failed, setFailed] = useState("");
  if (!isLocalImage(src) || failed === src)
    return (
      <span aria-hidden={alt === "" || undefined} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-100 px-1 text-center text-xs text-neutral-600">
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
      className="object-contain p-4"
      onError={() => setFailed(src)}
    />
  );
}

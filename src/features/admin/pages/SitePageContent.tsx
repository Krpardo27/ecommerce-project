import Image from "next/image";
import type { PageBlock } from "./page-schema";

export default function SitePageContent({
  blocks,
  preview = false,
}: {
  blocks: readonly PageBlock[];
  preview?: boolean;
}) {
  const Heading = preview ? "h3" : "h2";
  return (
    <div className="space-y-5 leading-relaxed text-zinc-800">
      {blocks.map((block, index) => {
        if (block.type === "heading")
          return (
            <Heading
              key={index}
              className="text-xl font-bold wrap-anywhere text-zinc-950"
            >
              {block.value}
            </Heading>
          );
        if (block.type === "image")
          return (
            <figure
              key={index}
              className="relative aspect-video overflow-hidden rounded-xl bg-zinc-50"
            >
              <Image
                src={block.value}
                alt={block.alt}
                fill
                sizes={
                  preview
                    ? "(min-width: 1280px) 360px, 90vw"
                    : "(min-width: 800px) 720px, 95vw"
                }
                className="object-contain"
              />
            </figure>
          );
        return (
          <p key={index} className="wrap-anywhere whitespace-pre-wrap">
            {block.value}
          </p>
        );
      })}
    </div>
  );
}

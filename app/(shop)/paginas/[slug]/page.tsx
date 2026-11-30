import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  maxPageDescription,
  pageSlugSchema,
  publicPagePath,
  readPageBlocks,
} from "@/src/features/admin/pages/page-schema";
import SitePageContent from "@/src/features/admin/pages/SitePageContent";
import { prisma } from "@/src/lib/prisma";
import { siteOrigin } from "@/src/utils/metadata";

const loadPublishedPage = cache(async (slug: string) => {
  if (!pageSlugSchema.safeParse(slug).success) notFound();
  const published = await prisma.sitePage.findFirst({
    where: { slug, publishedAt: { not: null } },
    select: {
      publishedTitle: true,
      publishedDescription: true,
      publishedBlocks: true,
    },
  });
  if (!published?.publishedTitle) notFound();
  const blocks = readPageBlocks(published.publishedBlocks);
  if (!blocks.success || !blocks.data.length) notFound();
  return {
    title: published.publishedTitle,
    description: published.publishedDescription,
    blocks: blocks.data,
  };
});

export async function generateMetadata({
  params,
}: PageProps<"/paginas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadPublishedPage(slug);
  const description =
    page.description ??
    page.blocks
      .find((block) => block.type === "text")
      ?.value.replace(/\s+/g, " ")
      .slice(0, maxPageDescription);
  return {
    title: page.title,
    description,
    metadataBase: siteOrigin(),
    alternates: { canonical: publicPagePath(slug) },
  };
}

export default async function PublicSitePage({
  params,
}: PageProps<"/paginas/[slug]">) {
  const page = await loadPublishedPage((await params).slug);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="mb-6 text-3xl font-bold tracking-tight wrap-anywhere text-zinc-950 sm:text-4xl">
        {page.title}
      </h1>
      <SitePageContent blocks={page.blocks} />
    </article>
  );
}

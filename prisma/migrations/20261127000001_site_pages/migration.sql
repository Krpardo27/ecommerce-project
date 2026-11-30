CREATE TABLE "SitePage" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "blocks" JSONB NOT NULL,
    "publishedTitle" TEXT,
    "publishedBlocks" JSONB,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SitePage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SitePage_publication_fields" CHECK ("publishedAt" IS NULL OR ("publishedTitle" IS NOT NULL AND "publishedBlocks" IS NOT NULL))
);

CREATE UNIQUE INDEX "SitePage_slug_key" ON "SitePage"("slug");
CREATE INDEX "SitePage_publishedAt_idx" ON "SitePage"("publishedAt");

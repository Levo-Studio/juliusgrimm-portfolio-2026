import type { Metadata } from "next";

type ArticleMetadataInput = {
  title: string;
  description: string;
  path: string;
  imageAlt: string;
  publishedTime?: string;
};

export const articleMetadata = ({ title, description, path, imageAlt, publishedTime }: ArticleMetadataInput): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title: `${title} | Julius Grimm`,
    description,
    url: path,
    type: "article",
    publishedTime,
    images: [{ url: "/jg_badge.png", width: 1200, height: 630, alt: imageAlt }]
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Julius Grimm`,
    description,
    images: ["/jg_badge.png"]
  }
});

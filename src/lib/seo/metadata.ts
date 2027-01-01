import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { clip } from "@/lib/utils/format";

type PageMeta = {
  title: string;
  description: string;
  /** Đường dẫn chuẩn, bắt đầu bằng / */
  path: string;
  image?: string;
  /** false: trang riêng của từng khách hoặc trang tìm kiếm, không cho Google lưu. */
  index?: boolean;
  article?: { published?: string; modified?: string };
};

/** Thẻ tiêu đề, mô tả, địa chỉ chuẩn, Open Graph và Twitter của một trang. */
export function pageMeta({ title, description, path, image, index = true, article }: PageMeta): Metadata {
  const text = clip(description);
  const images = image ? [{ url: image, alt: title }] : [SITE.shareImage];
  const common = { title, description: text, url: path, siteName: SITE.name, locale: "vi_VN", images };
  return {
    title,
    description: text,
    alternates: { canonical: path },
    robots:
      index && SITE.indexable
        ? { index: true, follow: true, googleBot: { "max-image-preview": "large" } }
        : { index: false, follow: index },
    openGraph: article
      ? { ...common, type: "article", publishedTime: article.published, modifiedTime: article.modified }
      : { ...common, type: "website" },
    twitter: { card: "summary_large_image", title, description: text, images: images.map((i) => i.url) },
  };
}

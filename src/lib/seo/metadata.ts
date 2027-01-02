import "server-only";
import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { getSite } from "@/lib/api/server";
import { publicImage } from "./image";
import { clip } from "@/lib/utils/format";
import type { Site } from "@/types/site";

type PageMeta = {
  title: string;
  /** Viết dạng hàm khi cần tên thương hiệu. */
  description: string | ((site: Site) => string);
  /** Đường dẫn chuẩn, bắt đầu bằng / */
  path: string;
  image?: string;
  /** false: trang riêng của từng khách hoặc trang tìm kiếm, không cho Google lưu. */
  index?: boolean;
  article?: { published?: string; modified?: string };
};

/** Ảnh hiện khi chia sẻ link lên Facebook, Zalo. */
export const shareImage = ({ share_image, name }: Site) =>
  share_image
    ? { url: publicImage(share_image, "jpg"), alt: name }
    : { url: "/hinh/chia-se.jpg", width: 1200, height: 630, alt: name };

/** Thẻ tiêu đề, mô tả, địa chỉ chuẩn, Open Graph và Twitter của một trang. */
export async function pageMeta({
  title,
  description,
  path,
  image,
  index = true,
  article,
}: PageMeta): Promise<Metadata> {
  const site = await getSite();
  const text = clip(typeof description === "string" ? description : description(site));
  const images = image ? [{ url: publicImage(image, "jpg"), alt: title }] : [shareImage(site)];
  const common = { title, description: text, url: path, siteName: site.name, locale: "vi_VN", images };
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

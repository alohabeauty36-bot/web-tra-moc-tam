import type { MetadataRoute } from "next";
import { policies } from "@/config/policies";
import { SITE } from "@/config/site";
import { getCatalog, getCategories, getNews, getSite } from "@/lib/api/server";
import { publicImage } from "@/lib/seo/image";
import { shows } from "@/lib/store/site";
import { articlePath, categoryPath, PAGES, policyPath, productPath, topicPath } from "@/lib/utils/urls";

export const revalidate = 600;

/**
 * Chỉ gồm địa chỉ chuẩn được Google lưu. lastModified chỉ ghi khi biết chắc ngày sửa (bài viết):
 * ghi ngày đoán thì Google sẽ bỏ qua cả cột này.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, categories, catalog, all] = await Promise.all([getSite(), getCategories(), getCatalog(), getNews()]);
  const news = shows(site, "news") ? all : { items: [], topics: [] };
  const latest = news.items
    .map((a) => a.updated_at ?? a.published_at)
    .sort()
    .at(-1);
  const url = (path: string, lastModified?: string, image?: string) => ({
    url: SITE.url + path,
    ...(lastModified && { lastModified }),
    ...(image && { images: [publicImage(image).replace(/&/g, "&amp;")] }),
  });
  return [
    url("/"),
    url(PAGES.products),
    ...(catalog.some((p) => p.old_price) ? [url(PAGES.sale)] : []),
    ...categories.map((c) => url(categoryPath(c))),
    ...catalog.map((p) => url(productPath(p), undefined, p.image)),
    ...(news.items.length ? [url(PAGES.news, latest)] : []),
    ...news.topics.map((t) => url(topicPath(t.name))),
    ...news.items.map((a) => url(articlePath(a), a.updated_at ?? a.published_at, a.image)),
    ...policies().map((p) => url(policyPath(p.id))),
  ];
}

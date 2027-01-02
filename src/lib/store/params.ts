import "server-only";
import { policies } from "@/config/policies";
import { STATIC } from "@/config/site";
import { getCatalog, getCategories, getNews } from "@/lib/api/server";
import { articlePath, categoryPath, pagePath, PAGES, policyPath, productPath, topicPath } from "@/lib/utils/urls";
import { PER_PAGE } from "./filters";

export const NEWS_PER_PAGE = 11; // một bài lớn và mười bài nhỏ

/** Mọi địa chỉ do trang [slug] vẽ. Web chạy bằng Node.js thì để trống: trang được tạo khi có người mở lần đầu rồi giữ lại. */
export async function allSlugs() {
  if (!STATIC) return [];
  const [categories, catalog, { items, topics }] = await Promise.all([getCategories(), getCatalog(), getNews()]);
  const pages = (path: string, total: number, per: number, first = 1) =>
    Array.from({ length: Math.ceil(total / per) }, (_, i) => i + 1)
      .filter((n) => n >= first)
      .map((n) => pagePath(path, n));
  const paths = [
    ...pages(PAGES.products, catalog.length, PER_PAGE, 2),
    ...pages(PAGES.sale, catalog.filter((p) => p.old_price).length, PER_PAGE, 2),
    ...pages(PAGES.news, items.length, NEWS_PER_PAGE, 2),
    ...policies().map((p) => policyPath(p.id)),
    ...topics.flatMap((t) =>
      pages(topicPath(t.name), items.filter((a) => a.topic_name === t.name).length, NEWS_PER_PAGE),
    ),
    ...categories.flatMap((c) => [
      categoryPath(c),
      ...pages(categoryPath(c), catalog.filter((p) => p.product_line === c.name).length, PER_PAGE, 2),
    ]),
    ...catalog.map(productPath),
    ...items.map(articlePath),
  ];
  return [...new Set(paths)].map((path) => ({ slug: path.slice(1) }));
}

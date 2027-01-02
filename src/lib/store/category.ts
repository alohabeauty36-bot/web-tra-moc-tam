import "server-only";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { money } from "@/lib/utils/format";
import { categoryPath, pagePath } from "@/lib/utils/urls";
import type { Category } from "@/types/store";

export async function categoryMeta(category: Category, page: number): Promise<Metadata> {
  const items = (await getCatalog()).filter((p) => p.product_line === category.name);
  const names = items
    .slice(0, 3)
    .map((p) => p.name)
    .join("; ");
  const from = items.length ? ` Giá từ ${money(Math.min(...items.map((p) => p.price)))}.` : "";
  return pageMeta({
    title: `${category.web?.title || category.name}${page > 1 ? `, trang ${page}` : ""}`,
    description: ({ name: shop }) =>
      (page === 1 && category.web?.description) ||
      `${category.name} ở ${shop}${page > 1 ? `, trang ${page}` : ""}: ${items.length} món.${from} ${names}`,
    path: pagePath(categoryPath(category), page),
    image: items[0]?.image,
  });
}

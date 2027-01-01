import "server-only";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SITE } from "@/config/site";
import { getCatalog, getCategories } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { money } from "@/lib/utils/format";
import { categoryPath, idOf, pagePath } from "@/lib/utils/urls";

/** Tìm danh mục theo số ở cuối địa chỉ. Đổi tên danh mục thì địa chỉ cũ chuyển hẳn sang địa chỉ mới. */
export async function findCategory(slug: string, page = 1) {
  const category = (await getCategories()).find((c) => c.id === idOf(slug));
  if (!category) notFound();
  const path = categoryPath(category);
  if (path !== `/danh-muc/${slug}`) permanentRedirect(pagePath(path, page));
  return { ...category, path };
}

export async function categoryMeta(slug: string, page = 1): Promise<Metadata> {
  const category = await findCategory(slug, page);
  const items = (await getCatalog()).filter((p) => p.product_line === category.name);
  const names = items
    .slice(0, 3)
    .map((p) => p.name)
    .join("; ");
  const from = items.length ? ` Giá từ ${money(Math.min(...items.map((p) => p.price)))}.` : "";
  return pageMeta({
    title: page > 1 ? `${category.name}, trang ${page}` : category.name,
    description: `${category.name} ở ${SITE.name}${page > 1 ? `, trang ${page}` : ""}: ${items.length} món.${from} ${names}`,
    path: pagePath(category.path, page),
    image: items[0]?.image,
  });
}

import "server-only";
import { cache } from "react";
import { getCatalog, getCategories } from "@/lib/api/server";
import { categoryPath } from "@/lib/utils/urls";

export type MenuItem = { name: string; path: string; image: string; count: number };
export type Menu = { categories: MenuItem[]; hasSale: boolean };

/** Danh mục kèm số món và ảnh món bán chạy nhất trong đó. */
export const loadMenu = cache(async (): Promise<Menu> => {
  const [categories, catalog] = await Promise.all([getCategories(), getCatalog()]);
  return {
    hasSale: catalog.some((p) => p.old_price),
    categories: categories.map((c) => {
      const items = catalog.filter((p) => p.product_line === c.name);
      return { name: c.name, path: categoryPath(c), image: items[0]?.image ?? "", count: items.length };
    }),
  };
});

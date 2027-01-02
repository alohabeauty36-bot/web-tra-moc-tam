"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSite } from "@/components/layout/SiteProvider";
import { shows } from "@/lib/store/site";
import type { Menu } from "@/lib/store/menu";
import { PAGES, splitPage } from "@/lib/utils/urls";

/** Hàng danh mục dưới đầu trang, trên máy tính. Trang chủ đã có cột danh mục riêng nên không hiện. */
export function CategoryNav({ menu }: { menu: Menu }) {
  const path = usePathname();
  const news = shows(useSite(), "news");
  if (path === "/") return null;
  const items = [
    ...menu.categories.map((c) => ({ ...c, sale: false })),
    ...(menu.hasSale ? [{ name: "Đang giảm giá", path: PAGES.sale, sale: true }] : []),
    ...(news ? [{ name: "Tin tức", path: PAGES.news, sale: false }] : []),
  ];
  return (
    <nav aria-label="Danh mục" className="hidden bg-white lg:block">
      <ul className="wrap flex gap-8 overflow-x-auto font-medium">
        {items.map((c) => {
          const on = splitPage(path).base === c.path;
          return (
            <li key={c.path}>
              <Link
                href={c.path}
                aria-current={on ? "page" : undefined}
                className={`hover:text-green flex min-h-[50px] items-center whitespace-nowrap ${on ? "text-green font-semibold shadow-[inset_0_-3px_0_var(--color-green)]" : c.sale ? "text-sale" : ""}`}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

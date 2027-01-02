"use client";

import Link from "next/link";
import { useSite } from "@/components/layout/SiteProvider";
import { usePath } from "@/hooks/usePath";
import { shows } from "@/lib/store/site";
import type { Menu } from "@/lib/store/menu";

/** Hàng danh mục dưới đầu trang, trên máy tính. Trang chủ đã có cột danh mục riêng nên không hiện. */
export function CategoryNav({ menu }: { menu: Menu }) {
  const path = usePath();
  const news = shows(useSite(), "news");
  if (path === "/") return null;
  const items = [
    ...menu.categories.map((c) => ({ ...c, sale: false })),
    ...(menu.hasSale ? [{ name: "Đang giảm giá", path: "/giam-gia", sale: true }] : []),
    ...(news ? [{ name: "Tin tức", path: "/tin-tuc", sale: false }] : []),
  ];
  return (
    <nav aria-label="Danh mục" className="hidden bg-white lg:block">
      <ul className="wrap flex gap-8 overflow-x-auto font-medium">
        {items.map((c) => {
          const on = path === c.path || path.startsWith(`${c.path}/`);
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

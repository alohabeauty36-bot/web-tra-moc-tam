"use client";

import { Fragment, type ReactNode } from "react";
import { useSite } from "@/components/layout/SiteProvider";
import { sectionOf, shows } from "@/lib/store/site";
import type { SectionKey } from "@/types/site";

/** Xếp các phần trang chủ theo thứ tự đặt ở trang quản trị. Phần đang ẩn vẫn nằm trong dữ liệu trang để bật lại là hiện ngay. */
export const HomeSections = ({ parts }: { parts: Record<SectionKey, ReactNode> }) =>
  useSite()
    .sections.filter((s) => s.on)
    .map((s) => <Fragment key={s.key}>{parts[s.key]}</Fragment>);

/** Hàng đầu trang chủ: cột danh mục (máy tính), khung lớn, hai khung nhỏ. Ẩn cột nào thì khung lớn rộng ra. */
export function HeroRow({ column, hero, tiles }: { column: ReactNode; hero: ReactNode; tiles: ReactNode }) {
  const site = useSite();
  const withColumn = sectionOf(site, "categories").on;
  const withTiles = shows(site, "tiles");
  const columns =
    withColumn && withTiles
      ? "lg:grid-cols-[250px_minmax(0,1fr)_300px]"
      : withColumn
        ? "lg:grid-cols-[250px_minmax(0,1fr)]"
        : withTiles
          ? "lg:grid-cols-[minmax(0,1fr)_300px]"
          : "";
  return (
    <div className={`grid gap-2.5 lg:gap-3.5 ${columns}`}>
      {withColumn && column}
      {hero}
      {withTiles && tiles}
    </div>
  );
}

/** Lưới danh mục trên điện thoại. Máy tính đã có cột danh mục ở hàng đầu, trừ khi hàng đó đang ẩn. */
export const CategoryGrid = ({ children }: { children: ReactNode }) => (
  <nav aria-label="Danh mục" className={sectionOf(useSite(), "hero").on ? "lg:hidden" : ""}>
    {children}
  </nav>
);

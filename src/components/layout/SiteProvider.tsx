"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { STATIC } from "@/config/site";
import { getStore } from "@/lib/api/client";
import { sectionOf, shows, siteColors, siteOf } from "@/lib/store/site";
import type { Part, SectionKey, Site } from "@/types/site";

const Context = createContext<Site | null>(null);

/** Cài đặt giao diện cho mọi phần của trang. Web tĩnh hỏi lại máy chủ khi mở, nên đổi ở trang quản trị là khách thấy ngay, không đợi xuất lại. */
export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  const [now, setNow] = useState<Site | null>(null);
  useEffect(() => {
    if (!STATIC) return;
    getStore().then(
      (store) => setNow(siteOf(store)),
      () => {}, // không hỏi được thì giữ giao diện lúc xuất trang
    );
  }, []);
  const shown = now ?? site;
  const colors = siteColors(shown);
  return (
    <Context value={shown}>
      {colors && <style>{colors}</style>}
      {children}
    </Context>
  );
}

export function useSite(): Site {
  const site = useContext(Context);
  if (!site) throw new Error("useSite phải nằm trong SiteProvider");
  return site;
}

/** Phần chủ cửa hàng ẩn hiện được. */
export const Show = ({ part, children }: { part: Part; children: ReactNode }) =>
  shows(useSite(), part) ? children : null;

/** Tiêu đề phần trang chủ, đổi được ở trang quản trị. */
export const SectionTitle = ({ of, children }: { of: SectionKey; children: string }) =>
  sectionOf(useSite(), of).title || children;

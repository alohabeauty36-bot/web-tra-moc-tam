"use client";

import Link from "next/link";
import { useSite } from "./SiteProvider";

/** Dòng thông báo trên cùng, bật ở trang quản trị. */
export function NoticeBar() {
  const { notice_on: on, notice, notice_link: link } = useSite();
  if (!on || !notice) return null;
  const box = "wrap flex min-h-11 items-center justify-center py-2 text-center font-medium";
  return (
    <div role="region" aria-label="Thông báo của cửa hàng" className="bg-yellow">
      {!link ? (
        <p className={box}>{notice}</p>
      ) : link.startsWith("/") ? (
        <Link href={link} className={`${box} underline underline-offset-4`}>
          {notice}
        </Link>
      ) : (
        <a href={link} target="_blank" rel="noopener" className={`${box} underline underline-offset-4`}>
          {notice}
        </a>
      )}
    </div>
  );
}

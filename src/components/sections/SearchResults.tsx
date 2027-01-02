"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { searchProducts } from "@/lib/store/filters";
import type { Product } from "@/types/store";
import { Listing } from "./Listing";
import { PAGES } from "@/lib/utils/urls";

/** Tìm ngay trên trình duyệt trong danh sách sản phẩm gửi kèm trang. */
export function SearchResults({ products }: { products: Product[] }) {
  const q = (useSearchParams().get("q") ?? "").trim().slice(0, 100);
  const found = searchProducts(products, q);
  if (found.length)
    return (
      <Listing
        key={q}
        title={`Tìm "${q}"`}
        products={found}
        categories={[...new Set(found.map((p) => p.product_line).filter(Boolean))]}
      />
    );
  return (
    <>
      <h1 className="title">Tìm sản phẩm</h1>
      <Notice
        title={q ? `Không có món nào tên "${q}"` : "Bạn cần mua gì?"}
        action={
          <Link href={PAGES.products} className="btn btn-main">
            Xem tất cả sản phẩm
          </Link>
        }
      >
        {q ? "Thử gõ ít chữ hơn, ví dụ trà sen. Gõ không dấu cũng được." : "Gõ tên món vào ô tìm ở đầu trang."}
      </Notice>
    </>
  );
}

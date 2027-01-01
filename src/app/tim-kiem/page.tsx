import type { Metadata } from "next";
import Link from "next/link";
import { Listing } from "@/components/sections/Listing";
import { Notice } from "@/components/ui/Notice";
import { getCatalog } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { searchProducts } from "@/lib/store/filters";

type Props = { searchParams: Promise<{ q?: string | string[] }> };
const queryOf = async (params: Props["searchParams"]) =>
  String((await params).q ?? "")
    .trim()
    .slice(0, 100);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await queryOf(searchParams);
  return pageMeta({
    title: q ? `Tìm "${q}"` : "Tìm sản phẩm",
    description: "Kết quả tìm sản phẩm.",
    path: "/tim-kiem",
    index: false,
  });
}

export default async function SearchPage({ searchParams }: Props) {
  const q = await queryOf(searchParams);
  const found = searchProducts(await getCatalog(), q);
  const lines = [...new Set(found.map((p) => p.product_line).filter(Boolean))];
  return (
    <main className="wrap flex flex-col gap-3.5 pt-4 pb-8 lg:gap-[22px] lg:pt-7 lg:pb-16">
      {found.length ? (
        <Listing key={q} title={`Tìm "${q}"`} products={found} categories={lines} />
      ) : (
        <>
          <h1 className="title">Tìm sản phẩm</h1>
          <Notice
            title={q ? `Không có món nào tên "${q}"` : "Bạn cần mua gì?"}
            action={
              <Link href="/san-pham" className="btn btn-main">
                Xem tất cả sản phẩm
              </Link>
            }
          >
            {q ? "Thử gõ ít chữ hơn, ví dụ trà sen. Gõ không dấu cũng được." : "Gõ tên món vào ô tìm ở đầu trang."}
          </Notice>
        </>
      )}
    </main>
  );
}

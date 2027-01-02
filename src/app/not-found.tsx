import type { Metadata } from "next";
import Link from "next/link";
import { PAGES } from "@/lib/utils/urls";

export const metadata: Metadata = { title: "Không tìm thấy trang", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="wrap py-10">
      <div className="card flex flex-col items-center gap-3 py-14 text-center">
        <h1 className="title">Không tìm thấy trang này</h1>
        <p className="text-muted max-w-md">Món hàng có thể đã ngừng bán, hoặc địa chỉ gõ chưa đúng.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href={PAGES.products} className="btn btn-main">
            Xem sản phẩm
          </Link>
          <Link href="/" className="btn btn-line">
            Về trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { OrderView } from "./OrderView";
import { PAGES } from "@/lib/utils/urls";

export function OrderPage() {
  const code = (useSearchParams().get("ma") ?? "").toUpperCase();
  if (/^[A-Z0-9-]{4,20}$/.test(code)) return <OrderView key={code} code={code} />;
  return (
    <>
      <h1 className="title">Đơn hàng</h1>
      <Notice
        title="Thiếu mã đơn"
        action={
          <Link href={PAGES.lookup} className="btn btn-main">
            Tra cứu đơn hàng
          </Link>
        }
      >
        Nhập mã đơn và số điện thoại đã đặt để xem đơn.
      </Notice>
    </>
  );
}

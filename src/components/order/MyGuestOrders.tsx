"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { guestOrders, session } from "@/lib/store/session";
import { date } from "@/lib/utils/format";
import { orderPath, PAGES } from "@/lib/utils/urls";

/** Các đơn đã đặt hoặc đã tra trên máy này. */
export function MyGuestOrders() {
  const orders = guestOrders.use();
  const me = session.use();
  return (
    <div className="flex flex-col gap-3.5">
      {me && (
        <Link href={PAGES.account} className="btn btn-line">
          Xem đơn trong tài khoản
        </Link>
      )}
      {orders.length > 0 && (
        <section aria-labelledby="may-nay" className="card">
          <h2 id="may-nay" className="card-title mb-2">
            Đơn trên máy này
          </h2>
          <ul>
            {orders.map((o) => (
              <li key={o.code} className="border-line flex items-center border-t">
                <Link href={orderPath(o.code)} className="flex min-h-14 flex-1 items-center gap-3 hover:underline">
                  <b className="font-semibold">{o.code}</b>
                  <span className="text-muted text-sm">{date(new Date(o.at).toISOString())}</span>
                  <ChevronRight aria-hidden size={20} className="ml-auto" />
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => guestOrders.set([])} className="link text-muted mt-2 min-h-11 text-sm">
            Xóa danh sách này khỏi máy
          </button>
        </section>
      )}
    </div>
  );
}

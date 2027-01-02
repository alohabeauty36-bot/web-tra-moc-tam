"use client";

import Link from "next/link";
import { Loading, Notice } from "@/components/ui/Notice";
import { useLoad } from "@/hooks/useLoad";
import { getCoupons } from "@/lib/api/client";
import { session } from "@/lib/store/session";
import { useReady } from "@/lib/store/stored";
import { CouponTicket } from "./CouponTicket";
import { LoadError } from "./MembersOnly";
import { PAGES } from "@/lib/utils/urls";

export function Coupons() {
  const ready = useReady();
  const me = session.use();
  const { data, error, reload } = useLoad(ready ? `ma:${me ? "toi" : "khach"}` : "", getCoupons);
  return (
    <>
      <div>
        <h1 className="title lg:text-[40px]">Mã giảm giá</h1>
        <p className="text-muted mt-1">
          Giỏ hàng tự chọn mã giảm nhiều nhất cho bạn. {!me && ready && "Đăng nhập để thấy thêm mã tặng riêng, nếu có."}
        </p>
      </div>
      {error ? (
        <LoadError error={error} reload={reload} />
      ) : !data ? (
        <Loading rows={2} />
      ) : data.length ? (
        <ul className="grid gap-3.5 xl:grid-cols-2">
          {data.map((c) => (
            <li key={c.code} className="card p-5">
              <CouponTicket coupon={c} />
            </li>
          ))}
        </ul>
      ) : (
        <Notice
          title="Chưa có mã giảm giá"
          action={
            <Link href={PAGES.sale} className="btn btn-main">
              Xem hàng đang giảm giá
            </Link>
          }
        />
      )}
    </>
  );
}

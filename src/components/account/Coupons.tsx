"use client";

import Link from "next/link";
import { Loading, Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { getCoupons } from "@/lib/api/client";
import { session } from "@/lib/store/session";
import { useReady } from "@/lib/store/stored";
import { date, money } from "@/lib/utils/format";
import { LoadError } from "./MembersOnly";

export function Coupons() {
  const ready = useReady();
  const me = session.use();
  const { data, error, reload } = useLoad(ready ? `ma:${me ? "toi" : "khach"}` : "", getCoupons);
  const copy = (code: string) =>
    navigator.clipboard.writeText(code).then(
      () => toast(`Đã chép mã ${code}`),
      () => toast("Chưa chép được. Bạn giữ tay vào mã để chép nhé.", { bad: true }),
    );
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
            <li key={c.code} className="card flex flex-wrap items-center gap-x-5 gap-y-3 p-5">
              <div className="flex-[1_1_200px]">
                {c.mine && <p className="text-green-ink text-sm font-semibold">Tặng riêng bạn</p>}
                <h2 className="text-lg font-bold">Giảm {money(c.discount)}</h2>
                <p className="text-muted text-sm">
                  {c.min_goods ? `Cho đơn từ ${money(c.min_goods)}` : "Cho mọi đơn"}
                  {c.ends_at && `, dùng tới ${date(c.ends_at)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copy(c.code)}
                aria-label={`Chép mã ${c.code}`}
                className="bg-cream hover:bg-yellow rounded-card min-h-[46px] border-[1.5px] border-dashed border-[#c99b00] px-4 font-bold transition-colors"
              >
                {c.code}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Notice
          title="Chưa có mã giảm giá"
          action={
            <Link href="/giam-gia" className="btn btn-main">
              Xem hàng đang giảm giá
            </Link>
          }
        />
      )}
    </>
  );
}

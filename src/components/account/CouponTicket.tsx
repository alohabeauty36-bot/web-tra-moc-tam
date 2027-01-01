"use client";

import { toast } from "@/components/ui/Toast";
import { date, money } from "@/lib/utils/format";
import type { Coupon } from "@/types/store";

const copy = (code: string) =>
  navigator.clipboard.writeText(code).then(
    () => toast(`Đã chép mã ${code}`),
    () => toast("Chưa chép được. Bạn giữ tay vào mã để chép nhé.", { bad: true }),
  );

export const CouponTicket = ({ coupon: c }: { coupon: Coupon }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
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
  </div>
);

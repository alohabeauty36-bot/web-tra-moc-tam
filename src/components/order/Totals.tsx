import type { ReactNode } from "react";
import { money } from "@/lib/utils/format";

export const TotalRow = ({ name, children, good }: { name: string; children: ReactNode; good?: boolean }) => (
  <div className={`flex justify-between gap-4 ${good ? "text-green" : ""}`}>
    <dt>{name}</dt>
    <dd className="text-right font-semibold tabular-nums">{children}</dd>
  </div>
);
type Props = {
  count: number;
  goods: number;
  discount?: { name: string; value: number };
  fee: ReactNode;
  total: number;
};
export const Totals = ({ count, goods, discount, fee, total }: Props) => (
  <dl className="flex flex-col gap-2.5">
    <TotalRow name={`Tiền hàng, ${count} món`}>{money(goods)}</TotalRow>
    {discount && (
      <TotalRow name={discount.name} good>
        {discount.value ? money(-discount.value) : "Kèm đơn"}
      </TotalRow>
    )}
    <TotalRow name="Phí giao hàng">{fee}</TotalRow>
    <div className="border-line flex items-baseline justify-between gap-4 border-t pt-3">
      <dt className="text-lg font-bold">Tổng cộng</dt>
      <dd className="text-[28px] leading-9 font-bold tabular-nums">{money(total)}</dd>
    </div>
  </dl>
);

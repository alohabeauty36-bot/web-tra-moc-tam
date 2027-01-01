import { Gift, PackageCheck, Truck, UserRound } from "lucide-react";
import { money } from "@/lib/utils/format";
import type { Store } from "@/types/store";

/** Bốn điều khách được hưởng. Chưa bật miễn phí giao hoặc tích điểm thì bỏ dòng đó. */
export function Benefits({ store }: { store: Store }) {
  const items = [
    ...(store.free_ship_from ? [{ Icon: Truck, text: `Miễn phí giao từ ${money(store.free_ship_from)}` }] : []),
    { Icon: PackageCheck, text: "Xem hàng rồi mới trả tiền" },
    { Icon: UserRound, text: "Mua không cần tài khoản" },
    ...(store.point_spend ? [{ Icon: Gift, text: "Tích điểm đổi quà" }] : []),
  ];
  return (
    <ul className="rounded-card grid grid-cols-2 gap-x-2 bg-white px-3 py-2 lg:grid-flow-col lg:grid-cols-none lg:gap-x-4 lg:px-[22px] lg:py-2.5">
      {items.map(({ Icon, text }) => (
        <li key={text} className="flex min-h-[52px] items-center gap-2.5 text-sm leading-5 font-medium lg:text-base">
          <Icon aria-hidden size={24} className="text-green flex-none" />
          {text}
        </li>
      ))}
    </ul>
  );
}

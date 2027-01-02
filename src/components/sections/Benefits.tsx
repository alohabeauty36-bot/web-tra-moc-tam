"use client";

import {
  Gift,
  Leaf,
  PackageCheck,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useSite } from "@/components/layout/SiteProvider";
import { shows } from "@/lib/store/site";
import { money } from "@/lib/utils/format";
import type { Benefit, BenefitIcon } from "@/types/site";

const ICONS: Record<BenefitIcon, LucideIcon> = {
  truck: Truck,
  check: PackageCheck,
  user: UserRound,
  gift: Gift,
  shield: ShieldCheck,
  leaf: Leaf,
  phone: Phone,
  return: RotateCcw,
};

/** Điều khách được hưởng, chủ cửa hàng tự ghi. Chưa ghi thì lấy theo cài đặt: chưa miễn phí giao hoặc tích điểm thì bỏ dòng đó. */
export function Benefits() {
  const site = useSite();
  const auto: Benefit[] = [
    ...(site.freeShipFrom ? [{ icon: "truck" as const, text: `Miễn phí giao từ ${money(site.freeShipFrom)}` }] : []),
    { icon: "check", text: "Xem hàng rồi mới trả tiền" },
    { icon: "user", text: "Mua không cần tài khoản" },
    ...(site.pointSpend && shows(site, "points") ? [{ icon: "gift" as const, text: "Tích điểm đổi quà" }] : []),
  ];
  const items = site.benefits.length ? site.benefits : auto;
  return (
    <ul className="rounded-card grid grid-cols-2 gap-x-2 bg-white px-3 py-2 lg:grid-flow-col lg:grid-cols-none lg:gap-x-4 lg:px-[22px] lg:py-2.5">
      {items.map(({ icon, text }) => {
        const Icon = ICONS[icon] ?? PackageCheck;
        return (
          <li key={text} className="flex min-h-[52px] items-center gap-2.5 text-sm leading-5 font-medium lg:text-base">
            <Icon aria-hidden size={24} className="text-green flex-none" />
            {text}
          </li>
        );
      })}
    </ul>
  );
}

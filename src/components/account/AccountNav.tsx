"use client";

import { Disc3, Gift, Heart, MessageSquareText, ReceiptText, Ticket, Truck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { getCoupons, getOrders, getSpins } from "@/lib/api/client";
import { favorites } from "@/lib/store/choices";
import { session, useSummary } from "@/lib/store/session";

const PAGES = [
  { href: "/tai-khoan", name: "Đơn mua", Icon: ReceiptText },
  { href: "/tai-khoan/diem", name: "Điểm và quà tặng", Icon: Gift },
  { href: "/tai-khoan/ma-giam-gia", name: "Mã giảm giá", Icon: Ticket },
  { href: "/tai-khoan/vong-quay", name: "Vòng quay", Icon: Disc3 },
  { href: "/tai-khoan/yeu-thich", name: "Yêu thích", Icon: Heart },
  { href: "/tai-khoan/danh-gia", name: "Đánh giá của bạn", Icon: MessageSquareText },
  { href: "/tai-khoan/dia-chi", name: "Địa chỉ nhận hàng", Icon: Truck },
  { href: "/tai-khoan/gioi-thieu", name: "Giới thiệu bạn bè", Icon: Users },
];

/** Cột trái trên máy tính, hàng nút vuốt ngang trên điện thoại. */
export function AccountNav({ wheel }: { wheel: boolean }) {
  const path = usePathname();
  const loved = favorites.use().length;
  const { orders, coupons, spins } = useSummary();
  const counts: Record<string, number | undefined> = {
    "/tai-khoan": orders,
    "/tai-khoan/ma-giam-gia": coupons,
    "/tai-khoan/vong-quay": spins,
    "/tai-khoan/yeu-thich": loved,
  };
  const token = session.use()?.token;
  useEffect(() => {
    if (!token) return;
    // Chỉ để hiện số đếm, hỏi không được thì thôi
    for (const ask of [getOrders, getCoupons, ...(wheel ? [getSpins] : [])]) ask().catch(() => {});
  }, [token, wheel]);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const on = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (on && list.current) list.current.scrollLeft = on.offsetLeft - 12;
  }, [path]);
  return (
    <nav
      aria-label="Tài khoản"
      className="lg:rounded-card max-lg:-mx-3 max-lg:min-w-0 md:max-lg:-mx-6 lg:bg-white lg:p-3"
    >
      <ul
        ref={list}
        className="relative flex gap-2 max-lg:overflow-x-auto max-lg:px-3 max-lg:py-1 md:max-lg:px-6 lg:flex-col lg:gap-1"
      >
        {PAGES.filter((p) => wheel || !p.href.endsWith("vong-quay")).map(({ href, name, Icon }) => {
          const on = path === href;
          return (
            <li key={href} className="flex-none">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`rounded-btn lg:rounded-card flex min-h-11 items-center gap-3 px-4 font-medium transition-colors lg:min-h-[50px] lg:px-3.5 ${on ? "bg-green lg:bg-green-soft lg:text-green-ink text-white lg:font-semibold" : "hover:bg-green-soft bg-white"}`}
              >
                <Icon aria-hidden size={22} className="max-lg:hidden" />
                <span className="flex-1">{name}</span>
                {!!counts[href] && <b className="text-sm font-semibold max-lg:hidden">{counts[href]}</b>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

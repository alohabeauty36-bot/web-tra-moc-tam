"use client";

import { ChevronLeft, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getPoints } from "@/lib/api/client";
import { cart, countOf, goodsOf } from "@/lib/store/cart";
import { session, useSummary } from "@/lib/store/session";
import { shows } from "@/lib/store/site";
import { money, number } from "@/lib/utils/format";

import { useSite } from "./SiteProvider";
import { PAGES } from "@/lib/utils/urls";

const useAccount = () => {
  const me = session.use();
  const { points } = useSummary();
  return me
    ? {
        href: PAGES.account,
        text: me.name.split(" ").slice(-2).join(" ") || "Tài khoản",
        points,
        label: "Tài khoản của bạn",
      }
    : { href: PAGES.login, text: "Đăng nhập", points: undefined, label: "Đăng nhập" };
};

export function AccountLink({ small }: { small?: boolean }) {
  const { href, text, label, points } = useAccount();
  const token = session.use()?.token;
  useEffect(() => {
    if (token && !small) getPoints().catch(() => {}); // mỗi lần mở web hỏi lại một lần, không được thì giữ số cũ
  }, [token, small]);
  const login = shows(useSite(), "login");
  if (!token && !login) return null;
  return small ? (
    <Link href={href} aria-label={label} className="icon-btn hover:bg-green-dark text-white">
      <User aria-hidden size={24} />
    </Link>
  ) : (
    <Link href={href} className="flex min-h-11 items-center gap-2 font-medium text-white hover:underline">
      <User aria-hidden size={22} />
      <span className="max-w-32 truncate">{text}</span>
      {points !== undefined && <span className="-ml-2 whitespace-nowrap">, {number(points)} điểm</span>}
    </Link>
  );
}

export function CartLink({ small }: { small?: boolean }) {
  const lines = cart.use();
  const count = countOf(lines);
  if (small) {
    return (
      <Link
        href={PAGES.cart}
        aria-label={`Giỏ hàng, ${count} món`}
        className="icon-btn hover:bg-green-dark relative text-white"
      >
        <ShoppingBag aria-hidden size={24} />
        {count > 0 && (
          <span className="bg-yellow text-ink absolute top-0 right-0 min-w-5 rounded-full px-1 text-center text-xs leading-5 font-bold">
            {count}
          </span>
        )}
      </Link>
    );
  }
  return (
    <Link
      href={PAGES.cart}
      className="bg-green-dark hover:bg-forest rounded-btn flex min-h-12 items-center gap-2.5 px-[18px] font-semibold whitespace-nowrap text-white transition-colors"
    >
      <ShoppingBag aria-hidden size={22} />
      {count ? `${number(count)} món, ${money(goodsOf(lines))}` : "Giỏ hàng"}
    </Link>
  );
}

/** Nút quay lại trên điện thoại, không có ở trang chủ. */
export function BackButton() {
  const router = useRouter();
  if (usePathname() === "/") return null;
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
  return (
    <button type="button" aria-label="Quay lại" onClick={back} className="icon-btn -ml-1 text-white">
      <ChevronLeft aria-hidden size={26} />
    </button>
  );
}

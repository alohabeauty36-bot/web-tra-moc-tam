"use client";

import { Gift, Menu as MenuIcon, MessageCircle, Newspaper, ReceiptText, Ticket, User, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Show, useSite } from "@/components/layout/SiteProvider";
import { Photo } from "@/components/ui/Photo";
import { shows } from "@/lib/store/site";
import type { Menu } from "@/lib/store/menu";
import { session } from "@/lib/store/session";
import { PAGES } from "@/lib/utils/urls";

/** Menu ba gạch trên điện thoại, trượt ra từ bên phải. */
export function MobileMenu({ menu }: { menu: Menu }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        aria-label="Mở menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="icon-btn -mr-1 text-white"
      >
        <MenuIcon aria-hidden size={26} />
      </button>
      {open && <Drawer menu={menu} onClose={close} />}
    </>
  );
}

function Drawer({ menu, onClose }: { menu: Menu; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const me = session.use();
  const site = useSite();
  const { zalo } = site;
  useEffect(() => {
    const dialog = box.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  // Bấm ra ngoài hoặc bấm vào một link bên trong thì đóng
  const onClick = (e: React.MouseEvent) =>
    (e.target === box.current || (e.target as Element).closest("a")) && onClose();
  const row = "flex min-h-12 items-center gap-3.5 px-1.5 text-base font-medium";
  return (
    <dialog
      ref={box}
      aria-label="Menu"
      onCancel={onClose}
      onClick={onClick}
      className="text-ink animate-menu mr-0 ml-auto h-dvh max-h-none w-[318px] max-w-[88vw] bg-white backdrop:bg-[rgb(6_30_18/0.6)]"
    >
      <nav aria-label="Menu" className="min-h-full">
        <div className="bg-green flex items-center gap-2 py-2.5 pr-2 pl-[18px] text-white">
          {me || shows(site, "login") ? (
            <Link
              href={me ? PAGES.account : PAGES.login}
              className="flex min-h-12 flex-1 items-center gap-3 text-[17px] font-semibold"
            >
              <User aria-hidden size={24} />
              <span className="truncate">{me ? me.name || "Tài khoản" : "Đăng nhập"}</span>
            </Link>
          ) : (
            <span className="flex min-h-12 flex-1 items-center text-[17px] font-semibold">{site.name}</span>
          )}
          <button type="button" aria-label="Đóng menu" onClick={onClose} className="icon-btn size-12">
            <X aria-hidden size={26} />
          </button>
        </div>
        <ul className="flex flex-col px-2 pt-2.5 pb-1.5">
          {menu.categories.map((c) => (
            <li key={c.path}>
              <Link
                href={c.path}
                className="hover:bg-photo rounded-btn flex min-h-[52px] items-center gap-3 px-3 text-base font-medium"
              >
                <span className="bg-photo relative size-[42px] overflow-hidden rounded-lg">
                  <Photo src={c.image} alt="" sizes="42px" className="object-cover object-[50%_60%]" />
                </span>
                <span className="flex-1">{c.name}</span>
                <span className="text-muted text-sm">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="border-line mx-3 flex flex-col border-t px-1 py-1.5">
          {menu.hasSale && (
            <li>
              <Link href={PAGES.sale} className={`${row} text-sale`}>
                <Ticket aria-hidden size={22} />
                Đang giảm giá
              </Link>
            </li>
          )}
          <li>
            <Link href={PAGES.lookup} className={row}>
              <ReceiptText aria-hidden size={22} />
              Tra đơn hàng
            </Link>
          </li>
          <Show part="points">
            <li>
              <Link href={PAGES.points} className={row}>
                <Gift aria-hidden size={22} />
                Điểm và quà tặng
              </Link>
            </li>
          </Show>
          <Show part="news">
            <li>
              <Link href={PAGES.news} className={row}>
                <Newspaper aria-hidden size={22} />
                Tin tức
              </Link>
            </li>
          </Show>
          {zalo && (
            <li>
              <a href={zalo} target="_blank" rel="noopener" className={row}>
                <MessageCircle aria-hidden size={22} />
                Nhắn Zalo cho cửa hàng
              </a>
            </li>
          )}
        </ul>
      </nav>
    </dialog>
  );
}

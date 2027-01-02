"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { toast } from "@/components/ui/Toast";
import { messageOf } from "@/lib/api/error";
import { payText, STATUS } from "@/lib/store/order";
import { reorder } from "@/lib/store/reorder";
import { date, money } from "@/lib/utils/format";
import type { Order } from "@/types/store";
import { orderPath } from "@/lib/utils/urls";

const SHOWN = 4;

export function OrderCard({ order: o }: { order: Order }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const status = STATUS[o.status];
  const again = async () => {
    setBusy(true);
    try {
      const { added, missed } = await reorder(o);
      if (!added) toast("Các món trong đơn này đang hết hàng. Bạn xem món khác nhé.", { bad: true });
      else {
        if (missed) toast("Có món đã hết hàng nên chưa thêm vào giỏ.", { bad: true });
        return router.push("/gio-hang");
      }
    } catch (e) {
      toast(messageOf(e), { bad: true });
    }
    setBusy(false);
  };
  return (
    <article
      aria-label={`Đơn ${o.code}`}
      className="rounded-card flex flex-col gap-3.5 bg-white px-[18px] py-5 md:px-[22px]"
    >
      <p className="flex flex-wrap justify-between gap-x-4 gap-y-1">
        <span>
          <b className="font-semibold">{o.code}</b>
          <span className="text-muted">, {date(o.created_at)}</span>
        </span>
        <b className={`font-semibold ${status.color}`}>{status.text}</b>
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5">
        <ul className="flex gap-2">
          {o.items.slice(0, SHOWN).map((i, n) => (
            <li key={n} className="bg-photo rounded-card relative size-[68px] overflow-hidden">
              <Photo src={i.image} alt={i.name} sizes="68px" />
            </li>
          ))}
          {o.items.length > SHOWN && (
            <li className="bg-photo rounded-card flex size-[68px] items-center justify-center font-semibold">
              +{o.items.length - SHOWN}
            </li>
          )}
        </ul>
        <p className="flex-[1_1_160px]">
          <span className="text-muted block">
            {o.items.reduce((n, i) => n + i.quantity, 0)} món, {payText(o)}
          </span>
          <b className="text-lg font-bold">{money(o.total)}</b>
        </p>
        <div className="flex flex-wrap gap-2.5 max-sm:w-full max-sm:*:flex-1 max-sm:*:px-2">
          <Link href={orderPath(o.code)} prefetch={false} className="btn btn-line btn-sm">
            Xem đơn
          </Link>
          {o.status === "done" && (
            <Link href="/tai-khoan/danh-gia" prefetch={false} className="btn btn-line btn-sm">
              Đánh giá
            </Link>
          )}
          {(o.status === "done" || o.status === "canceled") && (
            <button type="button" disabled={busy} onClick={again} className="btn btn-main btn-sm">
              Mua lại
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

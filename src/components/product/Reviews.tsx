"use client";

import { useState } from "react";
import { StarIcon, Stars } from "@/components/ui/Stars";
import { toast } from "@/components/ui/Toast";
import { getReviews } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import { date, number, score } from "@/lib/utils/format";
import type { ReviewPage } from "@/types/store";

const FIRST = 3;

export function Reviews({ productId, first }: { productId: string; first: ReviewPage }) {
  const [items, setItems] = useState(first.items);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const shown = open ? items : items.slice(0, FIRST);
  const { total, average } = first.summary;

  const more = async () => {
    if (!open) return setOpen(true);
    setBusy(true);
    try {
      const next = await getReviews(productId, page + 1);
      setItems([...items, ...next.items.filter((r) => !items.some((i) => i.id === r.id))]);
      setPage(page + 1);
    } catch (e) {
      toast(messageOf(e), { bad: true });
    }
    setBusy(false);
  };
  const hasMore = open ? page < first.total_pages : items.length > FIRST;

  return (
    <section id="danh-gia" aria-labelledby="danh-gia-td" className="card flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="danh-gia-td" className="card-title">
          Khách đã mua nói gì
        </h2>
        <span className="flex items-center gap-1.5 text-xl font-bold">
          {score(average)} <StarIcon size={20} />
          <span className="sr-only">trên 5, {number(total)} đánh giá</span>
        </span>
      </div>
      <ul>
        {shown.map((r) => (
          <li key={r.id} className="border-line flex flex-col gap-1.5 border-t py-4">
            <div className="flex items-center gap-2.5">
              <b className="font-semibold">{r.name || "Khách ẩn tên"}</b>
              <Stars value={r.stars} />
              <time dateTime={r.created_at} className="text-muted ml-auto text-sm">
                {date(r.created_at)}
              </time>
            </div>
            {r.variant && <span className="text-muted text-sm">Loại: {r.variant}</span>}
            {r.comment && <p className="break-words whitespace-pre-line">{r.comment}</p>}
          </li>
        ))}
      </ul>
      {hasMore && (
        <button type="button" onClick={more} disabled={busy} className="btn btn-line">
          {busy ? "Đang tải…" : open ? "Xem thêm đánh giá" : `Xem ${number(total)} đánh giá`}
        </button>
      )}
    </section>
  );
}

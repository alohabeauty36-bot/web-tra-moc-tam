"use client";

import Link from "next/link";
import { useState } from "react";
import { Loading, Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { SITE } from "@/config/site";
import { useLoad } from "@/hooks/useLoad";
import { getOrders, getPoints } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import type { OrderPage, OrderStatus } from "@/types/store";
import { Balance } from "./Balance";
import { LinkZalo } from "./LinkZalo";
import { LoadError, MembersOnly } from "./MembersOnly";
import { OrderCard } from "./OrderCard";
import { RewardList } from "./RewardList";
import { PAGES } from "@/lib/utils/urls";

type Filter = { name: string; statuses: OrderStatus[] };
const ALL: Filter = { name: "Tất cả", statuses: [] };
const FILTERS = [
  ALL,
  { name: "Chờ giao", statuses: ["new", "confirmed"] },
  { name: "Đang giao", statuses: ["shipping"] },
  { name: "Đã giao", statuses: ["done"] },
  { name: "Đã hủy", statuses: ["canceled"] },
] satisfies Filter[];
const countOf = (counts: OrderPage["counts"], statuses: OrderStatus[]) =>
  counts &&
  Object.entries(counts).reduce(
    (n, [s, c]) => (!statuses.length || statuses.includes(s as OrderStatus) ? n + c : n),
    0,
  );

export const MyOrders = () => (
  <MembersOnly
    title="Tài khoản"
    why="Đăng nhập để xem mọi đơn, điểm tích được và mua lại nhanh."
    extra={
      <Link href={PAGES.lookup} className="btn btn-line">
        Tra đơn bằng mã
      </Link>
    }
  >
    <Orders />
  </MembersOnly>
);

function Orders() {
  const [filter, setFilter] = useState<Filter>(ALL);
  const [turn, setTurn] = useState(0); // tăng sau khi nối Zalo để tải lại cả điểm
  const [more, setMore] = useState(false);
  const points = useLoad(`diem:${turn}`, getPoints);
  const statuses = filter.statuses.join(",");
  const { data, error, loading, reload, setData } = useLoad(`don:${turn}:${statuses}`, () => getOrders(1, statuses));
  // Giữ số đếm cũ khi đang đổi bộ lọc để hàng nút không nhảy
  const [counts, setCounts] = useState<OrderPage["counts"]>();
  if (data?.counts && data.counts !== counts) setCounts(data.counts);
  const next = async () => {
    if (!data) return;
    setMore(true);
    try {
      const page = await getOrders(data.page + 1, statuses);
      const known = new Set(data.items.map((o) => o.code));
      setData({ ...page, items: [...data.items, ...page.items.filter((o) => !known.has(o.code))] });
    } catch (e) {
      toast(messageOf(e), { bad: true });
    }
    setMore(false);
  };
  return (
    <>
      <Balance points={points.data} failed={!!points.error} />
      {SITE.zaloLink && <LinkZalo onDone={() => setTurn((n) => n + 1)} />}
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
        <h2 className="heading lg:text-[30px]">Đơn mua</h2>
        <div role="group" aria-label="Lọc đơn" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const n = countOf(counts, f.statuses);
            if (f.name === "Đã hủy" && !n) return null;
            return (
              <button
                key={f.name}
                type="button"
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
                className={`chip ${f === filter ? "chip-on" : ""}`}
              >
                {f.name} {n}
              </button>
            );
          })}
        </div>
      </div>
      {error ? (
        <LoadError error={error} reload={reload} />
      ) : loading || !data ? (
        <Loading />
      ) : data.items.length ? (
        <div className="flex flex-col gap-3.5">
          {data.items.map((o) => (
            <OrderCard key={o.code} order={o} />
          ))}
          {data.page < data.total_pages && (
            <button type="button" disabled={more} onClick={next} className="btn btn-line self-center">
              {more ? "Đang tải…" : "Xem thêm đơn"}
            </button>
          )}
        </div>
      ) : (
        <Notice
          title={filter.statuses.length ? "Không có đơn nào ở mục này" : "Bạn chưa có đơn nào"}
          action={
            <Link href={PAGES.products} className="btn btn-main">
              Xem sản phẩm
            </Link>
          }
        />
      )}
      {!!points.data?.rewards.length && (
        <>
          <h2 className="heading mt-1 lg:text-[30px]">Đổi quà</h2>
          <RewardList points={points.data} />
        </>
      )}
    </>
  );
}

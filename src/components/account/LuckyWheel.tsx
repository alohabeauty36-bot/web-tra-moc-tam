"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Loading, Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { getSpins, getStore, spin } from "@/lib/api/client";
import { ApiError, messageOf } from "@/lib/api/error";
import { keepSummary } from "@/lib/store/session";
import { middles, nextAngle } from "@/lib/store/wheel";
import { money, number } from "@/lib/utils/format";
import type { Coupon, Wheel } from "@/types/store";
import { CouponTicket } from "./CouponTicket";
import { LoadError, MembersOnly } from "./MembersOnly";
import { PAGES } from "@/lib/utils/urls";

const SPIN_MS = 4200;
const COLORS = [
  "var(--color-yellow)",
  "var(--color-green)",
  "#fff0c2",
  "#d63204",
  "var(--color-green-soft)",
  "#14201a",
  "#ffd3c4",
  "#56635b",
];
const colorOf = (i: number) => COLORS[i % COLORS.length];
const isDark = (i: number) => i % 2 === 1;
/** Ô nhỏ hơn số phần trăm này thì không đủ chỗ ghi chữ, khách xem ở bảng tỉ lệ. */
const LABEL_FROM = 8;

export const LuckyWheel = () => (
  <>
    <h1 className="title lg:text-[40px]">Vòng quay</h1>
    <MembersOnly why="Đăng nhập để quay. Mỗi đơn đã nhận được quay một lượt.">
      <Body />
    </MembersOnly>
  </>
);

function Body() {
  const { data, error, reload, setData } = useLoad("vong-quay", async () => {
    const { wheel } = await getStore();
    return { wheel, orders: wheel ? await getSpins() : [] };
  });
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Loading />;
  if (!data.wheel) {
    return (
      <Notice
        title="Vòng quay đang nghỉ"
        action={
          <Link href={PAGES.products} className="btn btn-main">
            Xem sản phẩm
          </Link>
        }
      >
        Bạn quay lại sau nhé. Mã đã trúng vẫn dùng được khi đặt hàng.
      </Notice>
    );
  }
  return (
    <Play
      wheel={data.wheel}
      orders={data.orders}
      onDone={(orders) => {
        keepSummary({ spins: orders.length });
        setData({ ...data, orders });
      }}
      onReload={reload}
    />
  );
}

type PlayProps = { wheel: Wheel; orders: string[]; onDone: (left: string[]) => void; onReload: () => void };
function Play({ wheel: { prizes, days }, orders, onDone, onReload }: PlayProps) {
  const [busy, setBusy] = useState(false);
  const [angle, setAngle] = useState(0);
  const [won, setWon] = useState<Coupon>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = async () => {
    const [order] = orders;
    if (!order) return;
    setBusy(true);
    try {
      // Kết quả do máy chủ rút, vòng quay chỉ dừng ở đúng ô đó. Mất mạng rồi bấm lại thì nhận đúng mã đã trúng.
      const coupon = await spin(order);
      const finish = () => {
        setBusy(false);
        setWon(coupon);
        onDone(orders.slice(1));
      };
      const slot = prizes.findIndex((p) => p.discount === coupon.discount);
      if (slot < 0) return finish(); // cửa hàng vừa đổi giải: báo luôn mã, không quay vào ô sai
      setAngle((now) => nextAngle(now, prizes, slot));
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timer.current = setTimeout(finish, calm ? 0 : SPIN_MS);
    } catch (e) {
      setBusy(false);
      toast(messageOf(e), { bad: true });
      if (e instanceof ApiError && e.status === 409) onReload(); // mất mạng thì giữ lượt để bấm lại
    }
  };

  return (
    <div className="grid items-start gap-3.5 lg:grid-cols-2 lg:gap-7">
      <section aria-label="Quay" className="card flex flex-col items-center gap-6 py-8">
        <Disc prizes={prizes} angle={angle} />
        {orders.length || busy ? (
          <button type="button" disabled={busy} onClick={play} className="btn btn-main w-full max-w-[320px]">
            {busy ? "Đang quay…" : `Quay ngay, còn ${orders.length} lượt`}
          </button>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="card-title">Bạn chưa có lượt quay</h2>
            <p className="text-muted max-w-sm">Mỗi đơn hàng đã nhận được quay một lượt, trong 14 ngày từ khi nhận.</p>
            <Link href={PAGES.products} className="btn btn-line">
              Xem sản phẩm
            </Link>
          </div>
        )}
      </section>
      <section aria-labelledby="ti-le" className="card">
        <h2 id="ti-le" className="card-title mb-2">
          Lượt nào cũng trúng mã giảm giá
        </h2>
        <ul>
          {prizes.map((p, i) => (
            <li key={p.discount} className="border-line flex items-center gap-3 border-t py-2.5">
              <span
                aria-hidden
                className="border-line size-5 flex-none rounded-full border"
                style={{ background: colorOf(i) }}
              />
              <span className="flex-1">
                Giảm {money(p.discount)}
                <span className="text-muted block text-sm">Đơn từ {money(p.min_goods)}</span>
              </span>
              <b className="font-semibold">
                <span className="sr-only">tỉ lệ trúng </span>
                {p.rate}%
              </b>
            </li>
          ))}
        </ul>
        <p className="text-muted border-line border-t pt-3 text-sm">
          Số phần trăm là tỉ lệ trúng. Mã dùng cho đơn sau, trong {days} ngày từ khi quay, chỉ trên tài khoản của bạn.
        </p>
      </section>
      {won && (
        <Dialog title="Bạn trúng mã giảm giá" onClose={() => setWon(undefined)}>
          <CouponTicket coupon={won} />
          <p className="text-muted mt-4">Giỏ hàng tự dùng mã này khi có lợi nhất, bạn không cần chép lại.</p>
          <Link href={PAGES.products} className="btn btn-main mt-5 w-full">
            Mua sắm ngay
          </Link>
        </Dialog>
      )}
    </div>
  );
}

function Disc({ prizes, angle }: { prizes: Wheel["prizes"]; angle: number }) {
  const at = middles(prizes);
  const slices = prizes.map(
    (p, i) => `${colorOf(i)} ${(at[i] ?? 0) - p.rate * 1.8}deg ${(at[i] ?? 0) + p.rate * 1.8}deg`,
  );
  return (
    <div aria-hidden className="relative w-full max-w-[320px]">
      <span className="border-t-ink absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 border-x-[13px] border-t-[24px] border-x-transparent" />
      <div
        className="relative aspect-square overflow-hidden rounded-full border-[6px] border-white shadow-[0_2px_14px_rgb(23_33_28/0.25)] transition-transform ease-[cubic-bezier(.15,.75,.15,1)] after:absolute after:inset-0 after:m-auto after:size-11 after:rounded-full after:bg-white"
        style={{
          background: `conic-gradient(${slices.join(", ")})`,
          transform: `rotate(${angle}deg)`,
          transitionDuration: `${SPIN_MS}ms`,
        }}
      >
        {prizes.map(
          (p, i) =>
            p.rate >= LABEL_FROM && (
              <span
                key={p.discount}
                className={`absolute inset-0 pt-5 text-center text-2xl leading-7 font-bold ${isDark(i) ? "text-white" : ""}`}
                style={{ transform: `rotate(${at[i] ?? 0}deg)` }}
              >
                {number(p.discount / 1000)}K
              </span>
            ),
        )}
      </div>
    </div>
  );
}

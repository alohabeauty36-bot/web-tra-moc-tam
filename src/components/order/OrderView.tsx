"use client";

import { Check, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CouponTicket } from "@/components/account/CouponTicket";
import { useSite } from "@/components/layout/SiteProvider";
import { Loading, Notice } from "@/components/ui/Notice";
import { Photo } from "@/components/ui/Photo";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { cancelGuestOrder, cancelOrder, findOrder, getOrder } from "@/lib/api/client";
import { ApiError, messageOf } from "@/lib/api/error";
import { discountOf, STATUS, stepOf, STEPS } from "@/lib/store/order";
import { guestOrders, session } from "@/lib/store/session";
import { shows } from "@/lib/store/site";
import { useReady } from "@/lib/store/stored";
import { dateTime, money, number } from "@/lib/utils/format";
import { orderPath, PAGES, productPath } from "@/lib/utils/urls";
import type { Order } from "@/types/store";
import { BankTransfer } from "./BankTransfer";
import { CancelDialog } from "./CancelDialog";
import { LookupForm } from "./LookupForm";
import { Totals } from "./Totals";

const POLL = 20_000;
const POLL_TIMES = 45; // 15 phút

export function OrderView({ code }: { code: string }) {
  const site = useSite();
  const { zalo } = site;
  const ready = useReady();
  const justPlaced = useSearchParams().get("moi") === "1";
  const me = session.use();
  const mine = guestOrders.use().find((o) => o.code === code);
  const phone = mine?.phone;
  /** Hỏi bằng tài khoản trước để có lượt quay, mã tặng. Không phải đơn của tài khoản thì dùng số điện thoại lưu trên máy. */
  const byOwner = (mine: () => Promise<Order>, guest: (phone: string) => Promise<Order>) => {
    if (!me) return guest(phone ?? "");
    return mine().catch((e: unknown) => {
      if (phone && e instanceof ApiError && (e.status === 404 || e.code === "TOKEN_INVALID")) return guest(phone);
      throw e;
    });
  };
  const load = () =>
    byOwner(
      () => getOrder(code),
      (p) => findOrder(code, p),
    );
  const {
    data: order,
    error,
    loading,
    reload,
    setData,
  } = useLoad(ready && (phone || me) ? `don:${code}:${phone ?? ""}:${me?.token ?? ""}` : "", load);
  const [canceling, setCanceling] = useState(false);

  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  const waitingMoney = !!order?.bank;
  useEffect(() => {
    if (!waitingMoney) return;
    let times = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (++times > POLL_TIMES) return clearInterval(timer);
      latest.current().then(setData, () => {});
    }, POLL);
    return () => clearInterval(timer);
  }, [waitingMoney, setData]);

  const title = <h1 className="title lg:text-[40px]">Đơn {code}</h1>;
  const lookup = (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      {title}
      <p className="text-muted">Điền số điện thoại đã đặt để xem đơn này.</p>
      <LookupForm code={code} />
    </div>
  );
  if (!ready || loading) {
    return (
      <>
        {title}
        <Loading />
      </>
    );
  }
  if (!phone && !me) return lookup;
  if (error || !order) {
    if (error instanceof ApiError && (error.status === 404 || error.code === "TOKEN_INVALID")) return lookup;
    return (
      <>
        {title}
        <Notice
          title="Chưa tải được đơn"
          action={
            <button type="button" onClick={reload} className="btn btn-main">
              Tải lại
            </button>
          }
        >
          {messageOf(error)}
        </Notice>
      </>
    );
  }

  const { goods, count, discount } = discountOf(order);
  const step = stepOf(order.status);
  const canceled = order.status === "canceled";
  const fresh = justPlaced && order.status === "new";
  const about = canceled
    ? order.cancel_reason && `Lý do: ${order.cancel_reason}.`
    : {
        new: "Cửa hàng sẽ gọi xác nhận.",
        confirmed: "Cửa hàng đang chuẩn bị hàng.",
        shipping: "Hàng đang trên đường tới bạn.",
        done: "Cảm ơn bạn đã mua hàng.",
      }[order.status as Exclude<Order["status"], "canceled">];
  const canEarn = !!phone && !me && !!mine?.claim && order.points > 0 && !canceled;

  return (
    <>
      <div className="flex items-center gap-3.5 lg:gap-5">
        <span
          className={`flex size-14 flex-none items-center justify-center rounded-full text-white lg:size-[72px] ${canceled ? "bg-muted" : "bg-green"}`}
        >
          {canceled ? <X aria-hidden size={34} /> : <Check aria-hidden size={34} />}
        </span>
        <div>
          <h1 className="title lg:text-[40px]">{fresh ? "Đã đặt hàng" : STATUS[order.status].text}</h1>
          <p className="text-muted">
            Đơn {order.code}
            {order.payment === "paid" && ", đã thanh toán"}
            {order.payment === "refunded" && ", đã hoàn tiền"}. {about}
          </p>
        </div>
      </div>
      {!canceled && (
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((name, i) => {
            const done = i < step;
            return (
              <li
                key={name}
                aria-current={i === step - 1 ? "step" : undefined}
                className="flex flex-col gap-1.5 lg:gap-2"
              >
                <span className={`h-1.5 rounded-full lg:h-2 ${done ? "bg-green" : "bg-[#cfdad2]"}`} />
                <span
                  className={`text-[13px] leading-[18px] lg:text-base lg:leading-6 ${done ? "font-semibold" : "text-muted font-medium"}`}
                >
                  {name}
                </span>
                {i === 0 && <time className="text-muted text-[13px] leading-[18px]">{dateTime(order.created_at)}</time>}
              </li>
            );
          })}
        </ol>
      )}
      <div className="grid items-start gap-3.5 lg:grid-cols-[1.35fr_1fr] lg:gap-7">
        <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5 lg:empty:hidden">
          {order.bank && <BankTransfer order={order} bank={order.bank} />}
          {(order.carrier || order.tracking_code) && (
            <section aria-labelledby="van-don" className="card">
              <h2 id="van-don" className="card-title mb-2">
                Vận chuyển
              </h2>
              {order.carrier && <p>{order.carrier}</p>}
              {order.tracking_code && (
                <p>
                  Mã vận đơn: <b className="font-semibold">{order.tracking_code}</b>
                </p>
              )}
            </section>
          )}
          {canEarn && shows(site, "login") && (
            <section
              aria-labelledby="diem"
              className="bg-cream rounded-card flex flex-col gap-3 px-5 py-[22px] lg:px-6"
            >
              <h2 id="diem" className="text-lg font-bold">
                Nhận {number(order.points)} điểm cho đơn này
              </h2>
              <p>Đăng nhập để đơn được ghi vào tài khoản và điểm được cộng khi giao xong.</p>
              <Link
                href={`${PAGES.login}?ve=${encodeURIComponent(orderPath(order.code))}`}
                className="btn btn-main self-start"
              >
                Đăng nhập
              </Link>
            </section>
          )}
          {order.spin && (
            <section
              aria-labelledby="quay"
              className="bg-cream rounded-card flex flex-col gap-3 px-5 py-[22px] lg:px-6"
            >
              <h2 id="quay" className="text-lg font-bold">
                Đơn này được quay một lượt
              </h2>
              <p>Lượt nào cũng trúng mã giảm giá cho đơn sau.</p>
              <Link href={PAGES.wheel} className="btn btn-main self-start">
                Quay ngay
              </Link>
            </section>
          )}
          {order.thanks && (
            <section
              aria-label="Quà cảm ơn"
              className="bg-cream rounded-card flex flex-col gap-3 px-5 py-[22px] lg:px-6"
            >
              <p>Cảm ơn bạn đã mua hàng. Đây là mã cho đơn sau:</p>
              <CouponTicket coupon={order.thanks} />
            </section>
          )}
          <section aria-labelledby="nhan" className="card">
            <h2 id="nhan" className="card-title mb-3">
              Người nhận
            </h2>
            <p>
              <b className="font-semibold">{order.receiver.name}</b>
              <br />
              {order.receiver.phone}
              <br />
              {order.receiver.address}
            </p>
            {order.note && <p className="text-muted mt-2">Lời nhắn: {order.note}</p>}
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
          <section aria-labelledby="mon" className="card flex flex-col gap-4">
            <h2 id="mon" className="card-title">
              Món đã đặt
            </h2>
            <ul>
              {order.items.map((i, n) => (
                <li key={n} className="border-line flex gap-3.5 border-t py-3.5">
                  <span className="bg-photo rounded-card relative size-[84px] flex-none overflow-hidden">
                    <Photo src={i.image} alt="" sizes="84px" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex justify-between gap-2.5">
                      <Link
                        href={productPath({ id: i.product_id })}
                        prefetch={false}
                        className="font-medium hover:underline"
                      >
                        {i.name}
                      </Link>
                      <b className="font-semibold whitespace-nowrap">{money(i.price * i.quantity)}</b>
                    </div>
                    <span className="text-muted text-sm">Số lượng {i.quantity}</span>
                  </div>
                </li>
              ))}
            </ul>
            <Totals
              count={count}
              goods={goods}
              discount={discount}
              fee={order.shipping_fee ? money(order.shipping_fee) : "Miễn phí"}
              total={order.total}
            />
          </section>
          <div className="flex flex-wrap gap-3">
            {zalo && (
              <a href={zalo} target="_blank" rel="noopener" className="btn btn-line flex-1 px-3">
                <MessageCircle aria-hidden size={22} />
                Nhắn cửa hàng
              </a>
            )}
            {order.can_cancel && (
              <button type="button" onClick={() => setCanceling(true)} className="btn btn-sale flex-1 px-3">
                Hủy đơn
              </button>
            )}
          </div>
        </div>
      </div>
      {canceling && (
        <CancelDialog
          paid={order.payment === "paid"}
          cancel={(reason) =>
            byOwner(
              () => cancelOrder(code, reason),
              (p) => cancelGuestOrder(code, p, reason),
            )
          }
          onClose={() => setCanceling(false)}
          onDone={(next) => {
            setCanceling(false);
            setData(next);
            toast("Đã hủy đơn");
          }}
        />
      )}
    </>
  );
}

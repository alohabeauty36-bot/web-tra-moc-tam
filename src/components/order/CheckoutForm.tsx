"use client";

import { Trash2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AddressFields } from "@/components/forms/AddressFields";
import { Field, Select } from "@/components/forms/Field";
import { useSite } from "@/components/layout/SiteProvider";
import { Dialog } from "@/components/ui/Dialog";
import { Alert, Loading, Notice } from "@/components/ui/Notice";
import { Photo } from "@/components/ui/Photo";
import { Stepper } from "@/components/ui/Stepper";
import { useCheckout } from "@/hooks/useCheckout";
import { messageOf } from "@/lib/api/error";
import { countOf, lineKey, removeLine, setQuantity } from "@/lib/store/cart";
import { shows } from "@/lib/store/site";
import { useReady } from "@/lib/store/stored";
import { money } from "@/lib/utils/format";
import { PAGES, policyPath, productPath } from "@/lib/utils/urls";
import { Totals } from "./Totals";

export function CheckoutForm() {
  const site = useSite();
  const ready = useReady();
  const { form, ...c } = useCheckout();
  const { lines, loading, error, reload, store } = c.details;
  if (!ready) return <Loading />;
  if (c.sending && !lines.length) return <Loading />;
  if (!lines.length) {
    return (
      <Notice
        title="Giỏ hàng đang trống"
        action={
          <Link href={PAGES.products} className="btn btn-main">
            Xem sản phẩm
          </Link>
        }
      >
        Bấm Thêm vào giỏ ở món bạn thích, món đó sẽ nằm ở đây.
      </Notice>
    );
  }
  if (error) {
    return (
      <Notice
        title="Chưa tải được giá mới nhất"
        action={
          <button type="button" onClick={reload} className="btn btn-main">
            Tải lại
          </button>
        }
      >
        {messageOf(error)}
      </Notice>
    );
  }
  const { totals } = c;
  const busy = c.sending || loading || !totals;
  const discount = c.reward
    ? { name: c.reward.name, value: c.reward.discount }
    : c.coupon
      ? { name: `Mã ${c.coupon.code}`, value: c.coupon.discount }
      : totals?.first
        ? { name: "Ưu đãi đơn đầu tiên", value: totals.first }
        : undefined;
  const submitText = c.sending ? "Đang gửi đơn…" : "Đặt hàng";

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        c.submit();
      }}
      className="grid items-start gap-3.5 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-7"
    >
      {/* Điện thoại: món đã chọn lên đầu, tổng tiền xuống cuối. Máy tính: cột phải. */}
      <section
        aria-labelledby="mon"
        className="card flex flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:rounded-b-none lg:shadow-none"
      >
        <h2 id="mon" className="card-title">
          Món đã chọn
        </h2>
        <ul>
          {lines.map((l) => (
            <li key={lineKey(l)} className="border-line flex gap-3.5 border-t py-3.5">
              <span className="bg-photo rounded-card relative size-[84px] flex-none overflow-hidden">
                <Photo src={l.image} alt="" sizes="84px" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex justify-between gap-2.5">
                  <Link href={productPath(l)} className="font-medium hover:underline">
                    {l.name}
                  </Link>
                  <b className="font-semibold whitespace-nowrap">{money(l.price * l.quantity)}</b>
                </div>
                {l.variant && <span className="text-muted text-sm">{l.variant}</span>}
                <div className="flex items-center justify-between gap-2">
                  <Stepper value={l.quantity} onChange={(n) => setQuantity(l, n)} label={`Số lượng ${l.name}`} />
                  <button
                    type="button"
                    aria-label={`Xóa ${l.name}`}
                    onClick={() => removeLine(l)}
                    className="icon-btn text-muted hover:bg-sale-soft hover:text-sale"
                  >
                    <Trash2 aria-hidden size={20} />
                  </button>
                </div>
                {l.problem && <span className="text-sale-ink text-sm font-medium">{l.problem}</span>}
              </div>
            </li>
          ))}
        </ul>
        {c.reward ? (
          <p className="bg-green-soft rounded-card flex items-center justify-between gap-3 py-1 pr-1 pl-4">
            <span>
              Đổi {c.reward.points} điểm: <b className="font-semibold">{c.reward.name}</b>
            </span>
            <button type="button" aria-label="Bỏ quà" onClick={c.dropReward} className="icon-btn hover:bg-white">
              <X aria-hidden size={20} />
            </button>
          </p>
        ) : (
          <CouponBox
            key={c.coupon?.code ?? ""}
            code={c.coupon?.code ?? ""}
            onApply={c.applyCoupon}
            onDrop={c.dropCoupon}
          />
        )}
      </section>

      <div className="flex min-w-0 flex-col gap-3.5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:gap-5">
        {!c.me && shows(site, "login") && (
          <div className="rounded-card flex flex-wrap items-center gap-3.5 bg-white px-5 py-[18px]">
            <p className="min-w-60 flex-1">
              <b className="block text-[17px] font-semibold">Mua không cần tài khoản</b>
              <span className="text-muted text-[15px]">Đăng nhập nếu bạn muốn tích điểm, đổi quà và xem lại đơn.</span>
            </p>
            <Link href={`${PAGES.login}?ve=${PAGES.cart}`} className="btn btn-line btn-sm">
              Đăng nhập
            </Link>
          </div>
        )}
        <section aria-labelledby="giao" className="card flex flex-col gap-4">
          <h2 id="giao" className="card-title">
            Giao tới đâu
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tên người nhận"
              name="name"
              autoComplete="name"
              maxLength={100}
              value={c.name}
              error={c.errors.name}
              onChange={(e) => c.setName(e.target.value)}
            />
            <Field
              label="Số điện thoại"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={16}
              value={c.phone}
              error={c.errors.phone}
              hint="Dùng để giao hàng và liên hệ về đơn"
              onChange={(e) => c.setPhone(e.target.value)}
            />
          </div>
          <AddressFields place={c.place} onChange={c.setPlace} errors={c.errors} />
          {totals && !totals.byProvince && !!store?.shipping_zones?.length && (
            <Select
              label="Khu vực giao hàng"
              name="zone"
              value={c.picked ?? "?"}
              error={c.errors.zone}
              onChange={(e) => c.setPicked(e.target.value)}
            >
              <option value="?" disabled>
                Chọn khu vực
              </option>
              {store.shipping_zones.map((z) => (
                <option key={z.name} value={z.name}>
                  {z.name}, {money(z.fee)}
                </option>
              ))}
              <option value="">Nơi khác, {money(store.shipping_fee)}</option>
            </Select>
          )}
          <Field
            label="Lời nhắn cho cửa hàng (không bắt buộc)"
            name="note"
            maxLength={300}
            value={c.note}
            error={c.errors.note}
            onChange={(e) => c.setNote(e.target.value)}
          />
        </section>
        <fieldset className="card">
          <legend className="card-title float-left mb-3">Cách trả tiền</legend>
          <div className="clear-both flex flex-col gap-3">
            {(
              [
                ["cod", "Trả tiền khi nhận hàng", "Xem hàng rồi trả cho người giao"],
                ["bank", "Chuyển khoản ngân hàng", "Đặt xong sẽ hiện mã QR để quét"],
              ] as const
            ).map(([id, name, about]) => (
              <label
                key={id}
                className={`has-focus-visible:outline-ink rounded-card flex cursor-pointer items-center gap-3.5 border-[1.5px] px-4 py-3.5 has-focus-visible:outline-3 ${c.method === id ? "border-green" : "border-[#cdd6cf]"}`}
              >
                <input
                  type="radio"
                  name="method"
                  value={id}
                  checked={c.method === id}
                  onChange={() => c.setMethod(id)}
                  className="accent-green size-[22px] flex-none"
                />
                <span>
                  <b className="block font-semibold">{name}</b>
                  <span className="text-muted text-sm">{about}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <section
        aria-label="Tổng tiền"
        className="card flex flex-col gap-4 lg:col-start-2 lg:row-start-2 lg:-mt-7 lg:rounded-t-none lg:pt-0"
      >
        {totals ? (
          <Totals
            count={countOf(lines)}
            goods={c.goods}
            discount={discount}
            fee={totals.unknownFee ? "Chọn nơi nhận để tính" : totals.fee ? money(totals.fee) : "Miễn phí"}
            total={totals.total}
          />
        ) : (
          <div className="skeleton h-36" />
        )}
        {c.problem && <Alert>{c.problem}</Alert>}
        <button type="submit" disabled={busy} className="btn btn-main min-h-[58px] text-lg max-lg:hidden">
          {submitText}
        </button>
        {c.askOffers && (
          <label className="text-muted flex cursor-pointer gap-3 text-sm leading-[21px]">
            <input
              type="checkbox"
              checked={c.offers}
              onChange={(e) => c.setOffers(e.target.checked)}
              className="accent-green mt-px size-5 flex-none"
            />
            <span>
              <b className="text-ink block text-[15px] font-semibold">Nhận tin ưu đãi qua Zalo (không bắt buộc)</b>
              Tối đa 2 tin mỗi tháng, tắt lúc nào cũng được.
            </span>
          </label>
        )}
        <p className="text-muted text-sm leading-[21px]">
          Bấm Đặt hàng là bạn đồng ý mua các món trên và đồng ý với{" "}
          <Link href={policyPath("thanh-toan")} target="_blank" className="link">
            chính sách của cửa hàng
          </Link>
          .
        </p>
      </section>

      <div className="bar items-center gap-3">
        <p className="flex-1 leading-5">
          <span className="text-muted block text-[13px]">Tổng cộng</span>
          <b className="text-xl font-bold tabular-nums">{totals ? money(totals.total) : "…"}</b>
        </p>
        <button type="submit" disabled={busy} className="btn btn-main min-w-[170px]">
          {submitText}
        </button>
      </div>

      {c.earlier && (
        <Dialog title="Bạn đã có một đơn vừa gửi" onClose={c.earlierActions.view}>
          <p>
            Lần bấm trước đã đặt được đơn <b>{c.earlier.code}</b>, tổng {money(c.earlier.total)}, khác với giỏ hàng lúc
            này. Bạn muốn xem đơn đó hay đặt thêm đơn mới?
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={c.earlierActions.view} className="btn btn-main flex-1">
              Xem đơn đó
            </button>
            <button type="button" onClick={c.earlierActions.orderAnyway} className="btn btn-line flex-1">
              Đặt thêm đơn mới
            </button>
          </div>
        </Dialog>
      )}
    </form>
  );
}

function CouponBox({
  code,
  onApply,
  onDrop,
}: {
  code: string;
  onApply: (code: string) => Promise<string>;
  onDrop: () => void;
}) {
  const [text, setText] = useState(code);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const apply = async () => {
    const wanted = text.trim().toUpperCase();
    if (!wanted) return setError("Gõ mã giảm giá rồi bấm Áp dụng.");
    setBusy(true);
    setError(await onApply(wanted));
    setBusy(false);
  };
  const used = !!code && text.trim().toUpperCase() === code;
  return (
    <div>
      <div className="flex gap-2.5">
        <input
          type="text"
          aria-label="Mã giảm giá"
          placeholder="Mã giảm giá"
          maxLength={20}
          autoCapitalize="characters"
          autoComplete="off"
          value={text}
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (!used) apply();
          }}
          className={`field min-h-12 min-w-0 flex-1 font-semibold uppercase placeholder:font-normal placeholder:normal-case ${used ? "border-green" : ""}`}
        />
        <button
          type="button"
          disabled={busy}
          onClick={used ? onDrop : apply}
          className="btn btn-line min-h-12 px-[18px]"
        >
          {used ? "Bỏ mã" : "Áp dụng"}
        </button>
      </div>
      <p role="status" className="text-sale-ink mt-1.5 text-sm font-medium empty:hidden">
        {error}
      </p>
    </div>
  );
}

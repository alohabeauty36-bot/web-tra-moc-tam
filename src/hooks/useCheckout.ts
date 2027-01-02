"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/Toast";
import { focusWrong } from "@/components/forms/Field";
import { createOrder, getCoupon, getCoupons, getOffers, getPoints } from "@/lib/api/client";
import { ApiError, messageOf } from "@/lib/api/error";
import { cart, goodsOf } from "@/lib/store/cart";
import { chosenReward, inviter, newRef, pendingRef, receiver as savedReceiver } from "@/lib/store/choices";
import { keepGuestOrder, session } from "@/lib/store/session";
import { bestCoupon, couponReason, firstDiscount, isSameOrder, previewTotals } from "@/lib/store/totals";
import { addressText, loadProvinces, type Place } from "@/lib/utils/places";
import { checkoutSchema, errorsOf, type Errors } from "@/lib/validations/checkout";
import type { Coupon, NewOrder, Order } from "@/types/store";
import { useCartDetails } from "./useCartDetails";
import { useLoad } from "./useLoad";
import { orderPath } from "@/lib/utils/urls";

/** Ô sai do máy chủ báo, đổi sang tên ô trên trang. */
const FIELD: Record<string, string> = {
  "receiver.name": "name",
  "receiver.phone": "phone",
  "receiver.address": "street",
  province: "province",
  note: "note",
  zone: "zone",
};

/** Mọi lựa chọn ở trang đặt hàng, tổng tiền xem trước và việc gửi đơn. */
export function useCheckout() {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const details = useCartDetails();
  const me = session.use();
  const saved = savedReceiver.use();
  const [typed, setTyped] = useState<{ name?: string; phone?: string; place?: Place }>({});
  const name = typed.name ?? (saved.name || me?.name || "");
  const phone = typed.phone ?? saved.phone;
  const place = typed.place ?? saved.place;
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<NewOrder["method"]>("cod");
  const [picked, setPicked] = useState<string>();
  const [offers, setOffers] = useState(false); // khách phải tự tích, không tích sẵn
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const [earlier, setEarlier] = useState<Order>();
  const [allowed, setAllowed] = useState<number>();
  const [choice, setChoice] = useState<Coupon | null>(); // undefined: tự lấy mã giảm nhiều nhất, null: khách bỏ mã
  const who = me ? "toi" : "khach";
  const coupons = useLoad(`ma:${who}`, getCoupons);
  const points = useLoad(me ? "diem" : "", getPoints);
  const agreed = useLoad(me ? "uu-dai" : "", getOffers);
  const rewardId = chosenReward.use();

  const { lines, store, loading } = details;
  const goods = goodsOf(lines);
  const reward = me
    ? points.data?.rewards.find(
        (r) => r.id === rewardId && r.in_stock && r.points <= (points.data?.points ?? 0) && r.discount < goods,
      )
    : undefined;
  const offer = me && points.data?.first_order ? store?.first_order : null;
  const first = firstDiscount(goods, offer, allowed);
  const wanted = choice === undefined ? bestCoupon(coupons.data ?? [], goods, first) : choice;
  const coupon = !reward && wanted && !couponReason(wanted, goods, first) ? wanted : undefined;
  const totals =
    store && previewTotals(store, goods, { offer, allowed, reward, coupon, province: place.province, picked });
  const askOffers = !!store?.offers && !agreed.data?.agreed && !agreed.loading;

  const { savePrices } = details;
  useEffect(() => {
    if (!loading) savePrices();
    // chỉ ghi lại một lần khi vừa có giá mới
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const clear = (...fields: string[]) => {
    setProblem("");
    setErrors((old) => ({ ...old, ...Object.fromEntries(fields.map((f) => [f, undefined])) }));
  };

  /** Trả câu báo lỗi, trống là đã dùng được mã. */
  const applyCoupon = async (code: string) => {
    try {
      const found = await getCoupon(code);
      const reason = couponReason(found, goods, first);
      if (reason) return reason;
      chosenReward.set(null);
      setChoice(found);
      return "";
    } catch (e) {
      return messageOf(e);
    }
  };
  const dropReward = () => chosenReward.set(null);

  const open = (order: Order) => {
    pendingRef.set("");
    if (!me) keepGuestOrder({ code: order.code, phone: order.receiver.phone, claim: order.claim, at: Date.now() });
    router.push(`${orderPath(order.code)}&moi=1`);
  };

  const refuse = (e: ApiError) => {
    if (e.code === "INVALID_INPUT") {
      const wrong: Errors = {};
      for (const [field, text] of Object.entries(e.extra.fields ?? {}))
        wrong[FIELD[field] ?? field] = String(Array.isArray(text) ? text[0] : text);
      setErrors(wrong);
      focusWrong(form.current);
    } else if (e.code === "OUT_OF_STOCK") details.reload();
    else if (e.code === "FIRST_ORDER_CHANGED") setAllowed(Number(e.extra.first_discount) || 0);
    else if (e.code === "REWARD_UNAVAILABLE") {
      dropReward();
      points.reload();
    } else if (e.code === "COUPON_UNAVAILABLE") {
      setChoice(null);
      coupons.reload();
    }
  };

  const submit = async () => {
    if (sending || !totals) return;
    setProblem("");
    const stuck = lines.find((l) => l.problem);
    if (stuck) return setProblem(`${stuck.name}: ${stuck.problem}`);
    const result = checkoutSchema.safeParse({ name, phone, ...place, note });
    const wrong = result.success ? {} : errorsOf(result.error);
    if (!totals.byProvince && totals.unknownFee) wrong.zone = "Chọn khu vực giao hàng để tính phí giao.";
    setErrors(wrong);
    if (!result.success || wrong.zone) {
      setProblem("Còn ô chưa điền đúng. Bạn xem các ô có chữ đỏ nhé.");
      return focusWrong(form.current);
    }
    setSending(true);
    const again = !!pendingRef.get();
    if (!again) pendingRef.set(newRef());
    try {
      const sent: NewOrder = {
        ref: pendingRef.get(),
        method,
        items: lines.map((l) => ({
          product_id: l.id,
          quantity: l.quantity,
          ...(l.variantId !== undefined && { variant_id: l.variantId }),
        })),
        receiver: {
          name: result.data.name.trim(),
          phone: result.data.phone,
          address: addressText(await loadProvinces(), place),
        },
        note: note.trim(),
        province: place.province,
        ...(!totals.byProvince && totals.zone && { zone: totals.zone }),
        ...(reward && { reward_id: reward.id }),
        ...(coupon && { coupon: coupon.code, coupon_discount: coupon.discount }),
        ...(totals.first && { first_discount: totals.first }),
        ...(me && inviter.get() && { referral: inviter.get() }),
        ...(askOffers && offers && { offers: true as const }),
      };
      const order = await createOrder(sent);
      savedReceiver.set({ name: sent.receiver.name, phone: sent.receiver.phone, place });
      dropReward();
      if (me) inviter.set("");
      if (again && !isSameOrder(sent, order)) {
        setSending(false);
        return setEarlier(order);
      }
      cart.set([]);
      open(order);
    } catch (e) {
      setSending(false);
      setProblem(messageOf(e));
      if (!(e instanceof ApiError)) return;
      // Máy chủ đã trả lời là không nhận đơn: lần bấm sau là đơn mới. Mất mạng hoặc máy chủ lỗi thì giữ mã để không thành hai đơn.
      if (e.status >= 400 && e.status < 500) pendingRef.set("");
      if (e.code === "TOKEN_INVALID") session.set(null);
      refuse(e);
    }
  };

  return {
    form,
    details,
    me,
    name,
    phone,
    place,
    note,
    method,
    offers,
    errors,
    problem,
    sending,
    earlier,
    goods,
    reward,
    coupon,
    totals,
    askOffers,
    picked,
    points: store?.point_spend
      ? Math.floor((goods - (reward?.discount ?? coupon?.discount ?? totals?.first ?? 0)) / store.point_spend)
      : 0,
    setName: (v: string) => (setTyped({ ...typed, name: v }), clear("name")),
    setPhone: (v: string) => (setTyped({ ...typed, phone: v }), clear("phone")),
    setPlace: (v: Place) => {
      setTyped({ ...typed, place: v });
      clear("province", "ward", "street");
    },
    setNote: (v: string) => (setNote(v), clear("note")),
    setPicked: (v: string) => (setPicked(v), clear("zone")),
    setMethod,
    setOffers,
    applyCoupon,
    dropReward,
    submit,
    dropCoupon: () => setChoice(null),
    earlierActions: {
      view: () => earlier && open(earlier),
      orderAnyway: () => {
        pendingRef.set("");
        setEarlier(undefined);
        toast("Bấm Đặt hàng lần nữa để gửi đơn mới");
      },
    },
  };
}

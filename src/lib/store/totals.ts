import type { Coupon, NewOrder, Order, Reward, Store } from "../../types/store.ts";
import { money } from "../utils/format.ts";

type Choices = {
  offer?: Store["first_order"];
  allowed?: number;
  reward?: Reward;
  coupon?: Coupon;
  province: string;
  picked?: string;
};

/** Mọi khu vực giao đã xếp tỉnh thành thì chọn tỉnh thành là biết phí, không thì khách tự chọn khu vực. */
export const zonesByProvince = (store: Store) => (store.shipping_zones ?? []).every((z) => z.provinces?.length);
const zoneOf = (store: Store, province: string) =>
  province ? (store.shipping_zones?.find((z) => z.provinces?.includes(province))?.name ?? "") : undefined;

/** Phí giao, cùng cách tính với máy chủ. goods: tiền hàng sau khi giảm. */
export const shippingFee = (store: Store, goods: number, zone = "") =>
  store.free_ship_from && goods >= store.free_ship_from
    ? 0
    : (store.shipping_zones?.find((z) => z.name === zone)?.fee ?? store.shipping_fee);

export const firstDiscount = (goods: number, offer: Store["first_order"], allowed?: number) =>
  allowed ?? (offer && goods >= offer.min_goods && goods > offer.discount ? offer.discount : 0);

/** Tổng tiền xem trước. Máy chủ tính lại khi đặt. Mỗi đơn dùng một trong ba: quà đổi điểm, mã giảm giá, ưu đãi đơn đầu. */
export function previewTotals(
  store: Store,
  goods: number,
  { offer, allowed, reward, coupon, province, picked }: Choices,
) {
  const first = reward || coupon ? 0 : firstDiscount(goods, offer, allowed);
  const paid = goods - (reward?.discount ?? coupon?.discount ?? first);
  const byProvince = zonesByProvince(store);
  const zone = byProvince ? zoneOf(store, province) : picked;
  const fee = shippingFee(store, paid, zone);
  const unknownFee = !!store.shipping_zones?.length && zone === undefined && fee > 0;
  return { first, byProvince, zone, fee, unknownFee, total: paid + (unknownFee ? 0 : fee) };
}

/** Còn thiếu bao nhiêu tiền hàng thì dùng được mã. Máy chủ không cho mã giảm hết tiền hàng. */
const missingFor = (c: Coupon, goods: number) => Math.max(c.min_goods, c.discount + 1) - goods;
/** Vì sao chưa dùng được mã, "" là dùng được. */
export const couponReason = (c: Coupon, goods: number, first: number) => {
  const missing = missingFor(c, goods);
  return missing > 0
    ? `Mua thêm ${money(missing)} để dùng mã ${c.code}.`
    : c.discount <= first
      ? "Ưu đãi đơn đầu tiên đang giảm bằng hoặc nhiều hơn mã này."
      : "";
};
export const bestCoupon = (list: Coupon[], goods: number, first: number) =>
  list.filter((c) => !couponReason(c, goods, first)).sort((a, b) => b.discount - a.discount)[0];

/** Máy chủ trả đơn cũ khi trùng ref. Đúng là đơn khách vừa gửi, hay là đơn của lần bấm trước? */
export const isSameOrder = (sent: NewOrder, got: Order) => {
  const key = (items: NewOrder["items"]) =>
    items
      .map((i) => `${i.product_id}|${i.variant_id ?? ""}|${i.quantity}`)
      .sort()
      .join();
  return (
    (got.status === "new" || got.status === "confirmed") &&
    key(sent.items) === key(got.items) &&
    sent.method === got.method &&
    sent.note === got.note &&
    (sent.reward_id ?? 0) === (got.reward?.id ?? 0) &&
    (sent.coupon ?? "") === (got.coupon ?? "") &&
    sent.receiver.name === got.receiver.name &&
    sent.receiver.phone === got.receiver.phone &&
    sent.receiver.address === got.receiver.address
  );
};

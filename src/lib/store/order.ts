import type { CancelReason, Order, OrderStatus } from "../../types/store.ts";

export const STATUS: Record<OrderStatus, { text: string; color: string }> = {
  new: { text: "Chờ xác nhận", color: "text-amber" },
  confirmed: { text: "Đã xác nhận", color: "text-amber" },
  shipping: { text: "Đang giao", color: "text-green" },
  done: { text: "Đã giao", color: "text-muted" },
  canceled: { text: "Đã hủy", color: "text-sale-ink" },
};
export const METHOD: Record<Order["method"], string> = { cod: "trả khi nhận hàng", bank: "chuyển khoản" };
export const payText = (o: Order) =>
  o.payment === "paid" ? "đã thanh toán" : o.payment === "refunded" ? "đã hoàn tiền" : METHOD[o.method];

export const REASONS: [CancelReason, string][] = [
  ["change_items", "Muốn đổi món hoặc số lượng"],
  ["change_address", "Muốn đổi địa chỉ nhận"],
  ["mistake", "Đặt nhầm"],
  ["not_needed", "Không còn nhu cầu"],
];

/** Bốn bước của một đơn và đang ở bước nào. */
export const STEPS = ["Đã đặt hàng", "Cửa hàng xác nhận", "Đang giao", "Đã giao"];
export const stepOf = (status: OrderStatus) => ({ new: 1, confirmed: 2, shipping: 3, done: 4, canceled: 0 })[status];

export const discountOf = (o: Order) => {
  const goods = o.items.reduce((n, i) => n + i.price * i.quantity, 0);
  const value = goods + o.shipping_fee - o.total;
  return {
    goods,
    count: o.items.reduce((n, i) => n + i.quantity, 0),
    discount:
      o.reward || value > 0 ? { name: o.coupon ? `Mã ${o.coupon}` : (o.reward?.name ?? "Giảm giá"), value } : undefined,
  };
};

import { stored } from "./stored";

export type Session = { token: string; name: string; linked: boolean };
export type GuestOrder = { code: string; phone: string; claim?: string; at: number };

/** Phiên đăng nhập. Mã phiên chỉ gửi cho máy chủ App Shoppe, không dùng cookie. */
export const session = stored<Session | null>("phien", null);

const KEEP_ORDERS = 20;
const KEEP_DAYS = 90;
/** Đơn đặt không tài khoản trên máy này, để khách mở lại không phải gõ mã và số điện thoại. */
export const guestOrders = stored<GuestOrder[]>("don-khach", []);
export const keepGuestOrder = (order: GuestOrder) =>
  guestOrders.set((old) => {
    const since = Date.now() - KEEP_DAYS * 86_400_000;
    const before = old.find((o) => o.code === order.code);
    return [{ ...before, ...order }, ...old.filter((o) => o.code !== order.code && o.at > since)].slice(0, KEEP_ORDERS);
  });
export const forgetClaim = (code: string) =>
  guestOrders.set((old) => old.map(({ claim, ...o }) => (o.code === code || !claim ? o : { ...o, claim })));

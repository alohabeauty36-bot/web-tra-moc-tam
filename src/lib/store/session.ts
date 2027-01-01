import { stored } from "./stored";

export type Session = { token: string; name: string; linked: boolean };
export type GuestOrder = { code: string; phone: string; claim?: string; at: number };

/** Phiên đăng nhập. Mã phiên chỉ gửi cho máy chủ App Shoppe, không dùng cookie. */
export const session = stored<Session | null>("phien", null);

/** Vài con số hiện ở đầu trang và menu tài khoản, nhớ lại từ lần hỏi máy chủ gần nhất. */
type Summary = { points?: number; orders?: number; coupons?: number; spins?: number };
const summary = stored<Summary & { token?: string }>("tom-tat", {});
const NOTHING: Summary = {};
export const useSummary = (): Summary => {
  const all = summary.use();
  const me = session.use();
  return me && all.token === me.token ? all : NOTHING; // số của tài khoản khác thì bỏ
};
export const keepSummary = (next: Summary) => {
  const token = session.get()?.token;
  if (token) summary.set((old) => (old.token === token ? { ...old, ...next } : { ...next, token }));
};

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

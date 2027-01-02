import { SITE } from "@/config/site";
import { keepSummary, session } from "@/lib/store/session";
import type {
  CancelReason,
  Coupon,
  MyReview,
  MyReviewItem,
  NewOrder,
  Order,
  OrderPage,
  Page,
  Points,
  Product,
  ProductDetail,
  Referral,
  ReviewPage,
  Store,
  WebLogin,
} from "@/types/store";
import { ApiError, readJson } from "./error";

type Options = { data?: unknown; token?: string };

async function call<T>(method: "GET" | "POST" | "DELETE", path: string, { data, token }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (data !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(SITE.api + path, {
      method,
      headers,
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  } catch {
    throw new ApiError(0, "OFFLINE", "Không nối được máy chủ. Kiểm tra mạng rồi thử lại.");
  }
  return readJson<T>(res);
}

/** Gọi bằng tài khoản đang đăng nhập. Phiên hết hạn thì xóa để web hiện lại nút Đăng nhập. */
async function mine<T>(method: "GET" | "POST" | "DELETE", path: string, data?: unknown): Promise<T> {
  const token = session.get()?.token;
  try {
    if (!token) throw new ApiError(401, "TOKEN_INVALID", "");
    return await call<T>(method, path, { data, token });
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== "TOKEN_INVALID") throw e;
    if (session.get()?.token === token) session.set(null);
    throw new ApiError(401, "TOKEN_INVALID", "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.");
  }
}
const maybeMine = <T>(path: string) => (session.get() ? mine<T>("GET", path) : call<T>("GET", path));

export const getStore = () => call<Store>("GET", "/store");
export const getProduct = (id: string) => call<ProductDetail>("GET", `/store/products/${encodeURIComponent(id)}`);
/** Mọi sản phẩm đang bán, để web tĩnh có giá mới. */
export const getCatalog = async () => {
  const page = (n: number) => call<Page<Product>>("GET", `/store/products?page=${n}`);
  const first = await page(1);
  const rest = await Promise.all(Array.from({ length: first.total_pages - 1 }, (_, i) => page(i + 2)));
  return [first, ...rest].flatMap((p) => p.items);
};
export const getReviews = (id: string, page: number) =>
  call<ReviewPage>("GET", `/store/products/${encodeURIComponent(id)}/reviews?page=${page}`);
export const getCoupons = () =>
  maybeMine<{ items: Coupon[] }>("/store/coupons").then(({ items }) => {
    keepSummary({ coupons: items.length });
    return items;
  });
export const getCoupon = (code: string) => maybeMine<Coupon>(`/store/coupons/${encodeURIComponent(code)}`);

export const getGoogleClient = () =>
  call<{ google_client_id: string }>("GET", "/store/web").then((r) => r.google_client_id);
export const loginGoogle = (credential: string) => call<WebLogin>("POST", "/store/web/login", { data: { credential } });
export const logout = () => mine<unknown>("POST", "/store/web/logout");
export const deleteAccount = () => mine<unknown>("DELETE", "/store/web/me");
export const claimOrder = (code: string, claim: string) => mine<unknown>("POST", "/store/web/claim", { code, claim });
export const linkZalo = (code: string) => mine<WebLogin>("POST", "/store/web/link", { code });

/** ref giữ nguyên tới khi biết kết quả, nên mất mạng rồi bấm lại không thành hai đơn. */
export const createOrder = (order: NewOrder) =>
  call<Order>("POST", "/store/web/orders", { data: order, token: session.get()?.token });
export const findOrder = (code: string, phone: string) =>
  call<Order>("POST", "/store/web/lookup", { data: { code, phone } });
export const cancelGuestOrder = (code: string, phone: string, reason: CancelReason) =>
  call<Order>("POST", "/store/web/cancel", { data: { code, phone, reason } });

export const getOrders = (page = 1, status = "") =>
  mine<OrderPage>("GET", `/store/orders?page=${page}${status && `&status=${status}`}`).then((r) => {
    if (r.counts) keepSummary({ orders: Object.values(r.counts).reduce((a, b) => a + b, 0) });
    return r;
  });
export const getOrder = (code: string) => mine<Order>("GET", `/store/orders/${encodeURIComponent(code)}`);
export const cancelOrder = (code: string, reason: CancelReason) =>
  mine<Order>("POST", `/store/orders/${encodeURIComponent(code)}/cancel`, { reason });
export const getPoints = () =>
  mine<Points>("GET", "/store/points").then((r) => {
    keepSummary({ points: r.points });
    return r;
  });
/** Mã các đơn còn lượt quay. */
export const getSpins = () =>
  mine<{ orders: string[] }>("GET", "/store/wheel").then(({ orders }) => {
    keepSummary({ spins: orders.length });
    return orders;
  });
export const spin = (code: string) => mine<Coupon>("POST", `/store/orders/${encodeURIComponent(code)}/spin`);
export const getReferral = () => mine<Referral>("GET", "/store/referral");
export const getMyReviews = () => mine<{ items: MyReviewItem[] }>("GET", "/store/reviews").then((r) => r.items);
export const sendReview = (review: { product_id: string; stars: number; comment: string; hide_name: boolean }) =>
  mine<MyReview>("POST", "/store/reviews", review);
export const getOffers = () => mine<{ agreed: boolean | null }>("GET", "/store/offers");
export const setOffers = (agreed: boolean) => mine<{ agreed: boolean | null }>("POST", "/store/offers", { agreed });

/** Dữ liệu máy chủ App Shoppe trả về. Ý nghĩa từng trường: docs/ZALO_MINI_APP.md và docs/WEBSITE.md bên repo api_products. */
import type { WebConfig } from "./site";

export type Page<T> = { page: number; total_pages: number; items: T[] };
export type ShippingZone = { name: string; fee: number; provinces?: string[] };
export type Store = {
  name: string;
  logo?: string;
  phone: string;
  shipping_fee: number;
  free_ship_from?: number;
  shipping_zones?: ShippingZone[];
  first_order?: { discount: number; min_goods: number } | null;
  referral?: { points: number; min_goods: number } | null;
  offers?: boolean;
  wheel?: Wheel | null;
  point_spend?: number;
  web?: WebConfig;
};
/** Vòng quay. rate: phần trăm trúng, cộng lại bằng 100. days: số ngày dùng mã. */
export type Wheel = { prizes: { discount: number; min_goods: number; rate: number }[]; days: number };
/** slug: đường dẫn trên web đặt ở trang quản trị. */
/** web: nội dung chủ viết cho trang danh mục, ô trống thì web tự ghi. Máy chủ bản cũ không có. */
export type Category = {
  id: number;
  name: string;
  slug?: string;
  web?: { title: string; description: string; blocks: ArticleBlock[] };
};
export type Variant = {
  id: number;
  name: string;
  price: number;
  old_price: number | null;
  sale_until: string | null;
  in_stock: boolean;
  left?: number | null;
};
export type Product = {
  id: string;
  slug?: string;
  name: string;
  image: string;
  price: number;
  old_price?: number | null;
  sale_until?: string | null;
  in_stock: boolean;
  product_line: string;
  variant_name?: string;
  variants?: Variant[];
  rating?: { average: number; total: number };
  sold?: number;
  left?: number | null;
};
export type Plant = { id: number; slug?: string; name: string; summary: string; image: string };
export type ProductDetail = Product & {
  description: string;
  images: string[];
  ingredients: string;
  pack_spec: string;
  weight: string;
  brand: string;
  origin: string;
  shelf_life: string;
  maker_name: string;
  maker_address: string;
  plants?: Plant[];
  /** Nội dung viết riêng cho web. blocks trống thì dùng description. */
  web?: { blocks: ArticleBlock[]; faqs: { q: string; a: string }[] };
};
export type Review = { id: number; name: string; stars: number; comment: string; variant: string; created_at: string };
export type ReviewPage = Page<Review> & { summary: { average: number; total: number; stars: Record<string, number> } };
export type MyReview = Review & { hide_name: boolean; hidden: boolean; hidden_reason: string };
export type MyReviewItem = {
  product_id: string;
  name: string;
  image: string;
  variant: string;
  review: MyReview | null;
};
export type Banner = {
  id: number;
  image: string;
  alt: string;
  link: { type: "product" | "line" | "points" | "none"; value: string };
};
export type Topic = { id: string; name: string };
export type ArticleCard = {
  id: number;
  slug?: string;
  topic: string;
  topic_name: string;
  title: string;
  summary: string;
  image: string;
  published_at: string;
  updated_at?: string;
};
export type ArticleBlock =
  { type: "heading" | "text"; text: string } | { type: "list"; items: string[] } | { type: "image"; image: string };
export type Article = ArticleCard & { source: string; blocks: ArticleBlock[] };
export type ArticlePage = Page<ArticleCard> & { topics: Topic[] };
export type Coupon = {
  code: string;
  name: string;
  discount: number;
  min_goods: number;
  ends_at: string | null;
  mine: boolean;
};
export type Referral = { code: string; joined: number; waiting: number; earned: number };
export type Reward = { id: number; name: string; points: number; discount: number; in_stock: boolean };
export type Points = {
  points: number;
  point_spend: number;
  first_order?: boolean;
  tier?: { spent: number; current: string; levels: { name: string; from: number; bonus: number }[] } | null;
  rewards: Reward[];
};
export type OrderLine = {
  product_id: string;
  variant_id?: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
};
export type OrderStatus = "new" | "confirmed" | "shipping" | "done" | "canceled";
export type Order = {
  code: string;
  created_at: string;
  status: OrderStatus;
  method: "cod" | "bank";
  payment: "unpaid" | "paid" | "refunded";
  items: OrderLine[];
  shipping_fee: number;
  total: number;
  points: number;
  points_used: number;
  reward: { id: number; name: string; discount: number } | null;
  receiver: { name: string; phone: string; address: string };
  note: string;
  coupon?: string;
  carrier?: string;
  tracking_code?: string;
  cancel_reason?: string;
  can_cancel?: boolean;
  bank: { bank: string; account_no: string; account_name: string; content: string; qr: string } | null;
  /** Mã tặng cho đơn sau và còn lượt quay hay không, chỉ có khi xem đơn bằng tài khoản. */
  thanks?: Coupon | null;
  spin?: boolean;
  /** Chỉ có khi vừa đặt không tài khoản: dùng để đưa đơn vào tài khoản sau. */
  claim?: string;
};
export type OrderPage = Page<Order> & { counts?: Record<OrderStatus, number> };
export type NewOrder = {
  ref: string;
  method: "cod" | "bank";
  items: { product_id: string; variant_id?: number; quantity: number }[];
  receiver: { name: string; phone: string; address: string };
  note: string;
  province?: string;
  zone?: string;
  reward_id?: number;
  first_discount?: number;
  coupon?: string;
  coupon_discount?: number;
  referral?: string;
  offers?: true;
};
export type CancelReason = "change_items" | "change_address" | "mistake" | "not_needed";
export type WebLogin = { token: string; name: string; linked: boolean };

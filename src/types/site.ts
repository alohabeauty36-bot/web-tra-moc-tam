/** Giao diện web chủ cửa hàng đặt ở trang quản trị: Bán lẻ, tab Website. Khớp StoreSite.php bên api_products. */
export const SECTIONS = ["hero", "categories", "benefits", "sale", "best", "news"] as const;
export type SectionKey = (typeof SECTIONS)[number];
export type Part =
  "tiles" | "news" | "points" | "coupons" | "lookup" | "zalo" | "login" | "reviews" | "sold" | "related";
export type BenefitIcon = "truck" | "check" | "user" | "gift" | "shield" | "leaf" | "phone" | "return";
export type Section = { key: SectionKey; on: boolean; title: string };
export type Benefit = { icon: BenefitIcon; text: string };

/** Trường web của GET /store. Máy chủ bản cũ không có trường này. */
export type WebConfig = {
  name: string;
  logo: string;
  show_name: boolean;
  icon: string;
  share_image: string;
  tagline: string;
  intro: string;
  color: string;
  accent: string;
  home_title: string;
  home_description: string;
  notice_on: boolean;
  notice: string;
  notice_link: string;
  email: string;
  hours: string;
  zalo_url: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  map_url: string;
  seller_name: string;
  seller_address: string;
  seller_tax: string;
  seller_license: string;
  bct_url: string;
  benefits: Benefit[];
  sections: Section[];
  hidden: Part[];
};

/** Cài đặt đã điền đủ chỗ trống, mọi phần của web đọc từ đây. */
export type Site = WebConfig & {
  phone: string;
  /** Link nhắn Zalo, trống là không có hoặc đang ẩn. */
  zalo: string;
  freeShipFrom: number;
  pointSpend: number;
};

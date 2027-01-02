import { z } from "zod/mini";

const text = z._default(z.string(), "");
const url = (example: string) =>
  z.string().check(z.regex(/^https?:\/\/[^\s/]+(\/[^\s]*)?$/, `phải là địa chỉ đầy đủ, ví dụ ${example}`));

const parsed = z
  .object({
    NEXT_PUBLIC_SITE_URL: url("https://tenmien.vn"),
    NEXT_PUBLIC_API_URL: url("https://api.tenmien.vn/v1"),
    NEXT_PUBLIC_SELLER_NAME: text,
    NEXT_PUBLIC_SELLER_ADDRESS: text,
    NEXT_PUBLIC_SELLER_TAX_ID: text,
    NEXT_PUBLIC_SELLER_EMAIL: text,
    NEXT_PUBLIC_ZALO_URL: text,
    NEXT_PUBLIC_ZALO_LINK: text,
    NEXT_PUBLIC_NOINDEX: text,
  })
  // Phải viết từng tên: Next.js chỉ thay giá trị vào mã chạy trên trình duyệt khi thấy đúng chữ process.env.TEN
  .safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SELLER_NAME: process.env.NEXT_PUBLIC_SELLER_NAME,
    NEXT_PUBLIC_SELLER_ADDRESS: process.env.NEXT_PUBLIC_SELLER_ADDRESS,
    NEXT_PUBLIC_SELLER_TAX_ID: process.env.NEXT_PUBLIC_SELLER_TAX_ID,
    NEXT_PUBLIC_SELLER_EMAIL: process.env.NEXT_PUBLIC_SELLER_EMAIL,
    NEXT_PUBLIC_ZALO_URL: process.env.NEXT_PUBLIC_ZALO_URL,
    NEXT_PUBLIC_ZALO_LINK: process.env.NEXT_PUBLIC_ZALO_LINK,
    NEXT_PUBLIC_NOINDEX: process.env.NEXT_PUBLIC_NOINDEX,
  });

if (!parsed.success) {
  const wrong = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  throw new Error(`Thiếu hoặc sai cài đặt trong file .env (xem .env.example). ${wrong}`);
}
const env = parsed.data;
const url_ = new URL(env.NEXT_PUBLIC_SITE_URL);

export const SITE = {
  name: "Trà Mộc Tâm",
  tagline: "Trà, cà phê, bánh mứt và quà tặng",
  url: url_.origin,
  api: env.NEXT_PUBLIC_API_URL.replace(/\/+$/, ""),
  /** Ảnh hiện khi chia sẻ link lên Facebook, Zalo. */
  shareImage: { url: "/hinh/chia-se.jpg", width: 1200, height: 630, alt: "Trà Mộc Tâm" },
  seller: {
    name: env.NEXT_PUBLIC_SELLER_NAME,
    address: env.NEXT_PUBLIC_SELLER_ADDRESS,
    taxId: env.NEXT_PUBLIC_SELLER_TAX_ID,
    email: env.NEXT_PUBLIC_SELLER_EMAIL,
  },
  zaloUrl: env.NEXT_PUBLIC_ZALO_URL,
  zaloLink: env.NEXT_PUBLIC_ZALO_LINK === "1",
  /** Bản chạy thử không cho Google lưu, để không trùng nội dung với web thật. */
  indexable:
    env.NEXT_PUBLIC_NOINDEX !== "1" &&
    !/^(localhost|[\d.]+|(dev|staging|test|thu)\..+|.+\.vercel\.app)$/.test(url_.hostname),
} as const;

/** Web xuất ra file HTML, không có máy chủ Node.js đứng sau. */
export const STATIC = process.env.NEXT_PUBLIC_WEB_TINH === "1";

/** Link nhắn Zalo cho cửa hàng, trống là chưa có. */
export const zaloUrl = (phone: string) => SITE.zaloUrl || (phone ? `https://zalo.me/${phone.replace(/\D/g, "")}` : "");

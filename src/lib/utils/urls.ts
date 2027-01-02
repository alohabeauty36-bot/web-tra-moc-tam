import type { ArticleCard, Category } from "../../types/store.ts";

/** Chữ thường không dấu để so khi tìm kiếm. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();

/** "Ấm, bình" thành "am-binh" */
export const slugify = (text: string) =>
  plain(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

/** Địa chỉ các trang có sẵn. Mỗi địa chỉ là một thư mục cùng tên trong src/app. Khớp PAGES ở StoreSlug.php bên api_products. */
export const PAGES = {
  products: "/san-pham.html",
  sale: "/giam-gia.html",
  search: "/tim-kiem.html",
  news: "/tin-tuc.html",
  cart: "/gio-hang.html",
  lookup: "/don-hang.html",
  order: "/xem-don-hang.html",
  login: "/dang-nhap.html",
  account: "/tai-khoan.html",
  points: "/diem-va-qua.html",
  coupons: "/ma-giam-gia.html",
  wheel: "/vong-quay.html",
  favorites: "/yeu-thich.html",
  reviews: "/danh-gia-cua-toi.html",
  addresses: "/dia-chi-nhan-hang.html",
  invite: "/gioi-thieu-ban-be.html",
} as const;

/** Mọi trang đều một cấp, đuôi .html. slug đặt ở trang quản trị; máy chủ bản cũ chưa gửi slug thì ghép từ tên và số. */
const page = (slug: string) => `/${slug}.html`;
const withId = (text: string, id: number) => [slugify(text), id].filter(Boolean).join("-");

/** Chỉ biết mã, như ở đơn hàng, thì dùng mã: sản phẩm đã đổi đường dẫn sẽ tự chuyển sang địa chỉ mới. */
export const productPath = (p: { id: string; slug?: string }) => page(p.slug || slugify(p.id));
export const categoryPath = (c: Category) => page(c.slug || withId(c.name, c.id));
export const articlePath = (a: Pick<ArticleCard, "id" | "title" | "slug">) => page(a.slug || withId(a.title, a.id));
export const topicPath = (name: string) => page(slugify(name));
export const policyPath = (id: string) => page(`chinh-sach-${id}`);
/** Trang xem một đơn. */
export const orderPath = (code: string) => `${PAGES.order}?ma=${encodeURIComponent(code)}`;
/** Trang 2 của /tra.html là /tra-trang-2.html */
export const pagePath = (base: string, page: number) =>
  page > 1 ? base.replace(/\.html$/, `-trang-${page}.html`) : base;
/** Ngược lại với pagePath. */
export const splitPage = (path: string) => {
  const m = /^(.+)-trang-([1-9]\d{0,3})\.html$/.exec(path);
  return m && Number(m[2]) > 1 ? { base: `${m[1]}.html`, page: Number(m[2]) } : { base: path, page: 1 };
};

/** Chỉ nhận đường dẫn trong web này, để link đăng nhập không đưa khách sang web lạ. */
export const safePath = (path: string | null | undefined, fallback: string) =>
  path && /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : fallback;

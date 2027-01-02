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

const withId = (text: string, id: number) => [slugify(text), id].filter(Boolean).join("-");

/** Mã sản phẩm của cửa hàng đã là chữ không dấu nối bằng gạch ngang và không đổi khi sửa tên, nên dùng thẳng làm địa chỉ. */
export const productPath = (id: string) => `/san-pham/${encodeURIComponent(id)}`;
export const categoryPath = (c: Category) => `/danh-muc/${withId(c.name, c.id)}`;
export const articlePath = (a: Pick<ArticleCard, "id" | "title">) => `/tin-tuc/${withId(a.title, a.id)}`;
export const topicPath = (name: string) => `/tin-tuc/chu-de/${slugify(name)}`;
/** Trang xem một đơn. */
export const orderPath = (code: string) => `/don-hang/xem/?ma=${encodeURIComponent(code)}`;
/** Địa chỉ trang có dấu / cuối, đúng như địa chỉ web mở ra, để Google không gặp bước chuyển hướng. */
export const withSlash = (path: string) => (/[?#]|\/$|\.[a-z0-9]+$/.test(path) ? path : `${path}/`);
export const pagePath = (base: string, page: number) => (page > 1 ? `${base}/trang/${page}` : base);

/** Số ở cuối địa chỉ. Đổi tên danh mục hay bài viết thì số vẫn giữ, địa chỉ cũ được chuyển sang địa chỉ mới. */
export const idOf = (slug: string) => {
  const id = Number(/(?:^|-)(\d{1,12})$/.exec(slug)?.[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

/** Chỉ nhận đường dẫn trong web này, để link đăng nhập không đưa khách sang web lạ. */
export const safePath = (path: string | null | undefined, fallback: string) =>
  path && /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : fallback;

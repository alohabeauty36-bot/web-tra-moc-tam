import "server-only";
import { STATIC } from "@/config/site";
import { getCatalog, getCategories, getNews } from "@/lib/api/server";
import { articlePath, categoryPath, slugify } from "@/lib/utils/urls";
import { PER_PAGE } from "./filters";

/**
 * Danh sách địa chỉ phải xuất ra HTML. Web chạy bằng Node.js thì để trống: trang được tạo khi có người mở lần đầu rồi giữ lại.
 * Next.js không cho danh sách trống khi xuất HTML, nên thêm địa chỉ EMPTY (ra trang 404), deploy/xuat-html.mjs xóa đi sau đó.
 */
export const EMPTY = "khong-co";
const list = async <T extends object>(empty: T, make: () => Promise<T[]>) => {
  if (!STATIC) return [];
  const all = await make();
  return all.length ? all : [empty];
};
const last = (path: string) => path.split("/").at(-1) ?? "";
/** Số trang từ 2 trở đi. */
const pages = (total: number, per: number) =>
  Array.from({ length: Math.max(0, Math.ceil(total / per) - 1) }, (_, i) => ({ page: String(i + 2) }));

export const NEWS_PER_PAGE = 11; // một bài lớn và mười bài nhỏ

export const productParams = () => list({ id: EMPTY }, async () => (await getCatalog()).map(({ id }) => ({ id })));
export const allPageParams = () => list({ page: EMPTY }, async () => pages((await getCatalog()).length, PER_PAGE));
export const salePageParams = () =>
  list({ page: EMPTY }, async () => pages((await getCatalog()).filter((p) => p.old_price).length, PER_PAGE));
export const categoryParams = () =>
  list({ slug: EMPTY }, async () => (await getCategories()).map((c) => ({ slug: last(categoryPath(c)) })));
export const categoryPageParams = () =>
  list({ slug: EMPTY, page: EMPTY }, async () => {
    const [categories, catalog] = await Promise.all([getCategories(), getCatalog()]);
    return categories.flatMap((c) =>
      pages(catalog.filter((p) => p.product_line === c.name).length, PER_PAGE).map((p) => ({
        slug: last(categoryPath(c)),
        ...p,
      })),
    );
  });
export const articleParams = () =>
  list({ slug: EMPTY }, async () => (await getNews()).items.map((a) => ({ slug: last(articlePath(a)) })));
export const newsPageParams = () =>
  list({ page: EMPTY }, async () => pages((await getNews()).items.length, NEWS_PER_PAGE));
export const topicParams = () =>
  list({ topic: EMPTY }, async () => (await getNews()).topics.map((t) => ({ topic: slugify(t.name) })));
export const topicPageParams = () =>
  list({ topic: EMPTY, page: EMPTY }, async () => {
    const { items, topics } = await getNews();
    return topics.flatMap((t) =>
      pages(items.filter((a) => a.topic_name === t.name).length, NEWS_PER_PAGE).map((p) => ({
        topic: slugify(t.name),
        ...p,
      })),
    );
  });

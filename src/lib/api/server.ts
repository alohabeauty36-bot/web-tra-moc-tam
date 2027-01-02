import "server-only";
import { cache } from "react";
import { SITE, STATIC } from "@/config/site";
import type {
  Article,
  ArticleCard,
  ArticlePage,
  Banner,
  Category,
  Page,
  Product,
  ProductDetail,
  ReviewPage,
  Store,
  Topic,
} from "@/types/store";
import { siteOf } from "@/lib/store/site";
import { ApiError, readJson } from "./error";

/** Số giây giữ dữ liệu trước khi hỏi lại máy chủ. Giá và tồn kho được máy chủ xét lại lúc đặt hàng. */
const KEEP = 60;
const MAX_PAGES = 50;

async function get<T>(path: string): Promise<T> {
  const res = await fetch(SITE.api + path, {
    headers: { Accept: "application/json" },
    next: { revalidate: KEEP },
    signal: AbortSignal.timeout(15_000),
  });
  return readJson<T>(res);
}

/**
 * Lúc build mà máy chủ App Shoppe chưa chạy thì vẫn build được; trang tự tải lại dữ liệu sau khi web chạy.
 * Web tĩnh thì dừng ngay, kể cả khi cửa hàng đang đóng: xuất ra trang trống rồi đẩy lên là mất web đang chạy.
 */
const building = process.env.NEXT_PHASE === "phase-production-build";

/**
 * soft: phần phụ của trang, lỗi thì dùng giá trị thay thế. Phần chính không dùng soft:
 * lỗi phải ném ra để Next.js giữ bản trang đang có thay vì lưu trang trống.
 */
async function load<T>(path: string, fallback: T, soft = false): Promise<T> {
  try {
    return await get<T>(path);
  } catch (e) {
    if (!STATIC && (soft || building || (e instanceof ApiError && e.code === "STORE_CLOSED"))) return fallback;
    throw e;
  }
}

/** null: cửa hàng đang đóng. */
export const getStore = cache(() => load<Store | null>("/store", null));
/** Giao diện web đặt ở trang quản trị. */
export const getSite = cache(async () => siteOf(await getStore()));
export const getCategories = cache(
  async () => (await load<{ items: Category[] }>("/store/categories", { items: [] })).items,
);
export const getBanners = cache(
  async () => (await load<{ items: Banner[] }>("/store/banners", { items: [] }, true)).items,
);
export const getBestSellers = cache(
  async () => (await load<{ items: Product[] }>("/store/best-sellers", { items: [] }, true)).items,
);

async function allPages<T, P extends Page<T>>(first: P, path: (page: number) => string): Promise<T[]> {
  const rest = Array.from({ length: Math.min(first.total_pages, MAX_PAGES) - 1 }, (_, i) => i + 2);
  const pages = await Promise.all(rest.map((page) => get<P>(path(page))));
  return [first, ...pages].flatMap((p) => p.items);
}

/** Mọi sản phẩm đang bán, bán chạy đứng trước. */
export const getCatalog = cache(async (): Promise<Product[]> => {
  const path = (page: number) => `/store/products?page=${page}`;
  const first = await load<Page<Product>>(path(1), { page: 1, total_pages: 1, items: [] });
  return (await allPages<Product, Page<Product>>(first, path)).sort(
    (a, b) => Number(b.in_stock) - Number(a.in_stock) || (b.sold ?? 0) - (a.sold ?? 0),
  );
});

/** null: không có sản phẩm hay bài viết này. */
async function find<T>(path: string): Promise<T | null> {
  try {
    return await get<T>(path);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.code === "STORE_CLOSED")) return null;
    throw e;
  }
}
export const getProduct = cache((id: string) => find<ProductDetail>(`/store/products/${encodeURIComponent(id)}`));
export const getReviews = cache((id: string) =>
  load<ReviewPage | null>(`/store/products/${encodeURIComponent(id)}/reviews`, null, true),
);
export const getArticle = cache((id: number) => find<Article>(`/store/articles/${id}`));

/** Địa chỉ cũ và địa chỉ đang dùng. Máy chủ bản cũ chưa có thì coi như không có gì. */
export const getMoved = cache(
  async () => (await find<{ items: { from: string; to: string }[] }>("/store/web/moved"))?.items ?? [],
);

/** Mọi bài viết, mới nhất trước, kèm các mục đang có bài. */
export const getNews = cache(async (): Promise<{ items: ArticleCard[]; topics: Topic[] }> => {
  const path = (page: number) => `/store/articles?page=${page}`;
  const first = await load<ArticlePage>(path(1), { page: 1, total_pages: 1, items: [], topics: [] });
  return { topics: first.topics, items: await allPages<ArticleCard, ArticlePage>(first, path) };
});

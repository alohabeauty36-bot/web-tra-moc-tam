import type { Product } from "../../types/store.ts";
import { plain } from "../utils/urls.ts";

export const PER_PAGE = 12;
export const SORTS = [
  ["ban-chay", "Bán chạy nhất"],
  ["gia-thap", "Giá thấp trước"],
  ["gia-cao", "Giá cao trước"],
  ["giam-gia", "Giảm nhiều nhất"],
] as const;
export const PRICES = [
  { id: "duoi-100", name: "Dưới 100.000đ", fits: (v: number) => v < 100_000 },
  { id: "100-300", name: "100.000đ đến 300.000đ", fits: (v: number) => v >= 100_000 && v <= 300_000 },
  { id: "tren-300", name: "Trên 300.000đ", fits: (v: number) => v > 300_000 },
];
export type Filters = {
  lines: string[];
  prices: string[];
  sale: boolean;
  stock: boolean;
  sort: (typeof SORTS)[number][0];
};

const off = (p: Product) => (p.old_price ? 1 - p.price / p.old_price : 0);

/** Danh sách đưa vào đã xếp bán chạy trước, nên kiểu bán chạy giữ nguyên thứ tự. */
export function filterProducts(products: Product[], f: Filters): Product[] {
  const list = products.filter(
    (p) =>
      (!f.lines.length || f.lines.includes(p.product_line)) &&
      (!f.prices.length || PRICES.some((x) => f.prices.includes(x.id) && x.fits(p.price))) &&
      (!f.sale || !!p.old_price) &&
      (!f.stock || p.in_stock),
  );
  if (f.sort === "gia-thap") return list.sort((a, b) => a.price - b.price);
  if (f.sort === "gia-cao") return list.sort((a, b) => b.price - a.price);
  if (f.sort === "giam-gia") return list.sort((a, b) => off(b) - off(a));
  return list;
}

/** Tìm không phân biệt dấu, chữ nào cũng phải có trong tên hoặc danh mục. */
export function searchProducts(products: Product[], query: string): Product[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return words.length
    ? products.filter((p) => words.every((w) => plain(`${p.name} ${p.product_line}`).includes(w)))
    : [];
}

import type { Product, Variant } from "@/types/store";
import { stored } from "./stored";

/** Giá trong giỏ là giá lúc thêm, chỉ để hiện nhanh. Trang đặt hàng hỏi lại máy chủ. */
export type CartLine = {
  id: string;
  variantId?: number;
  name: string;
  variant: string;
  image: string;
  price: number;
  quantity: number;
};
export const MAX_QUANTITY = 99;
const MAX_LINES = 50;

export const cart = stored<CartLine[]>("gio-hang", []);
const sameLine = (a: Pick<CartLine, "id" | "variantId">, b: Pick<CartLine, "id" | "variantId">) =>
  a.id === b.id && a.variantId === b.variantId;
export const lineKey = (l: Pick<CartLine, "id" | "variantId">) => `${l.id}|${l.variantId ?? ""}`;

/** Loại đang hiện giá ở danh sách: rẻ nhất trong các loại còn hàng. */
export const defaultVariant = (p: Pick<Product, "variants">): Variant | undefined =>
  [...(p.variants ?? [])].sort((a, b) => Number(b.in_stock) - Number(a.in_stock) || a.price - b.price)[0];

/** false khi giỏ đã đủ số loại hàng cho một đơn. */
export function addToCart(
  p: Pick<Product, "id" | "name" | "image" | "price">,
  variant: Variant | undefined,
  quantity = 1,
): boolean {
  const line: CartLine = {
    id: p.id,
    name: p.name,
    image: p.image,
    price: variant?.price ?? p.price,
    variant: variant?.name ?? "",
    variantId: variant?.id,
    quantity,
  };
  const old = cart.get();
  const before = old.find((l) => sameLine(l, line));
  if (!before && old.length >= MAX_LINES) return false;
  cart.set(
    before
      ? old.map((l) => (l === before ? { ...line, quantity: Math.min(MAX_QUANTITY, l.quantity + quantity) } : l))
      : [...old, line],
  );
  return true;
}
export const setQuantity = (line: CartLine, quantity: number) =>
  cart.set((old) =>
    old.map((l) => (sameLine(l, line) ? { ...l, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) } : l)),
  );
export const removeLine = (line: CartLine) => cart.set((old) => old.filter((l) => !sameLine(l, line)));
export const countOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const goodsOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.price * l.quantity, 0);

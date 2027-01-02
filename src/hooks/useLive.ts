import { useEffect, useState, useSyncExternalStore } from "react";
import { STATIC } from "@/config/site";
import { getCatalog, getProduct } from "@/lib/api/client";
import { ApiError } from "@/lib/api/error";
import type { Product } from "@/types/store";

/**
 * Web tĩnh: giá và tồn kho trong HTML là lúc xuất trang, nên trình duyệt hỏi lại máy chủ App Shoppe rồi thay vào.
 * Web chạy bằng Node.js tự làm mới mỗi phút nên không hỏi.
 */
const KEEP = 5 * 60_000;
let live: Map<string, Product> | null = null;
let asked = 0;
const listeners = new Set<() => void>();

function ask() {
  if (!STATIC || Date.now() - asked < KEEP) return;
  asked = Date.now();
  getCatalog().then(
    (items) => {
      live = new Map(items.map((p) => [p.id, p]));
      listeners.forEach((tell) => tell());
    },
    () => {}, // không hỏi được thì giữ giá trong trang; lúc đặt hàng máy chủ vẫn xét lại giá
  );
}
const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
const gone = (p: Product): Product => ({
  ...p,
  in_stock: false,
  variants: p.variants?.map((v) => ({ ...v, in_stock: false })),
});
const fresh = (p: Product, now: Map<string, Product>) => now.get(p.id) ?? gone(p);

const useCatalog = () => {
  useEffect(ask);
  return useSyncExternalStore(
    subscribe,
    () => live,
    () => null,
  );
};
export function useLiveProducts(products: Product[]) {
  const now = useCatalog();
  return now ? products.map((p) => fresh(p, now)) : products;
}
export const useLiveCard = (product: Product) => {
  const now = useCatalog();
  return now ? fresh(product, now) : product;
};

/** Trang chi tiết: hỏi riêng món này để có đủ các loại và số còn lại. */
export function useLiveDetail(product: Product) {
  const [now, setNow] = useState(product);
  useEffect(() => {
    if (!STATIC) return;
    let on = true;
    getProduct(product.id).then(
      (p) => on && setNow(p),
      (e: unknown) => on && e instanceof ApiError && e.status === 404 && setNow(gone(product)),
    );
    return () => {
      on = false;
    };
  }, [product]);
  return now.id === product.id ? now : product;
}

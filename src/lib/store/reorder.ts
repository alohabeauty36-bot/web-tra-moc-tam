import { getProduct } from "@/lib/api/client";
import { ApiError } from "@/lib/api/error";
import type { Order } from "@/types/store";
import { addToCart } from "./cart";

/** Mua lại: bỏ các món còn hàng của đơn cũ vào giỏ theo giá đang bán. Trả số món đã thêm và số món không thêm được. */
export async function reorder(order: Order) {
  const items = await Promise.all(
    order.items.map(async (i) => {
      const product = await getProduct(i.product_id).catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      });
      const variant = product?.variants?.find((v) => v.id === i.variant_id);
      const ok = product && (product.variants?.length ? variant?.in_stock : product.in_stock);
      return ok ? { product, variant, quantity: i.quantity } : null;
    }),
  );
  const added = items.filter((i) => i && addToCart(i.product, i.variant, i.quantity)).length;
  return { added, missed: items.length - added };
}

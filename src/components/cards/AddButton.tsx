"use client";

import { toast } from "@/components/ui/Toast";
import { addToCart, defaultVariant } from "@/lib/store/cart";
import type { Product } from "@/types/store";
import { PAGES } from "@/lib/utils/urls";

/** Thêm đúng món đang hiện giá. Sản phẩm nhiều loại thì thêm loại rẻ nhất còn hàng, khách đổi loại ở trang sản phẩm. */
export function AddButton({ product }: { product: Product }) {
  const add = () => {
    const variant = defaultVariant(product);
    const ok = addToCart(product, variant);
    toast(
      ok ? `Đã thêm ${variant ? `${variant.name} ` : ""}vào giỏ` : "Giỏ đã đủ 50 loại hàng, đặt đơn này trước nhé",
      { bad: !ok, link: { href: PAGES.cart, text: "Xem giỏ" } },
    );
  };
  return (
    <button
      type="button"
      disabled={!product.in_stock}
      onClick={add}
      aria-label={product.in_stock ? `Thêm vào giỏ: ${product.name}` : `${product.name} đã hết hàng`}
      className="bg-green-soft text-green-ink hover:bg-green disabled:bg-photo disabled:text-muted rounded-btn min-h-11 text-[15px] font-semibold transition-colors hover:text-white"
    >
      {product.in_stock ? "Thêm vào giỏ" : "Hết hàng"}
    </button>
  );
}

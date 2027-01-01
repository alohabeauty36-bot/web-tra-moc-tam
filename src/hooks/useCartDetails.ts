import { getProduct, getStore } from "@/lib/api/client";
import { ApiError } from "@/lib/api/error";
import { cart, lineKey, type CartLine } from "@/lib/store/cart";
import type { ProductDetail } from "@/types/store";
import { useLoad } from "./useLoad";

/** problem: vì sao món này chưa đặt được, "" là đặt được. */
export type CheckedLine = CartLine & { problem: string };

function check(line: CartLine, product: ProductDetail | null | undefined): CheckedLine {
  if (product === undefined) return { ...line, problem: "" };
  if (!product) return { ...line, problem: "Món này không còn bán. Bạn bỏ khỏi giỏ nhé." };
  const variant = product.variants?.find((v) => v.id === line.variantId);
  if (product.variants?.length && !variant)
    return { ...line, problem: "Loại này không còn bán. Bạn bỏ khỏi giỏ rồi chọn loại khác." };
  const now = variant ?? product;
  const problem = !now.in_stock
    ? "Món này vừa hết hàng. Bạn bỏ khỏi giỏ nhé."
    : now.left && line.quantity > now.left
      ? `Chỉ còn ${now.left}. Bạn giảm số lượng nhé.`
      : "";
  return { ...line, name: product.name, image: product.image, variant: variant?.name ?? "", price: now.price, problem };
}

/** Giỏ hàng kèm giá và tồn kho mới nhất. Chỉ hỏi lại khi danh sách món đổi, không hỏi khi đổi số lượng. */
export function useCartDetails() {
  const lines = cart.use();
  const ids = [...new Set(lines.map((l) => l.id))].sort();
  const load = useLoad(ids.join(","), async () => {
    const found = await Promise.all(
      ids.map((id) =>
        getProduct(id).catch((e: unknown) => {
          if (e instanceof ApiError && e.status === 404) return null;
          throw e;
        }),
      ),
    );
    return new Map(ids.map((id, i) => [id, found[i]]));
  });
  const store = useLoad("cua-hang", getStore);
  const checked = lines.map((l) => check(l, load.data?.get(l.id)));
  return {
    lines: checked,
    store: store.data,
    error: load.error ?? store.error,
    loading: load.loading || store.loading,
    reload: () => {
      load.reload();
      store.reload();
    },
    /** Ghi giá mới vào giỏ để số tiền ở đầu trang cũng đúng. */
    savePrices: () => {
      const byKey = new Map(checked.map((l) => [lineKey(l), l]));
      cart.set((old) => old.map((l) => ({ ...l, price: byKey.get(lineKey(l))?.price ?? l.price })));
    },
  };
}

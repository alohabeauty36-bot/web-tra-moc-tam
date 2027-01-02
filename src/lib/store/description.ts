import type { ProductDetail } from "../../types/store.ts";

/** Chữ mô tả sản phẩm cho Google: lấy từ mô tả riêng của web, chưa có thì dùng mô tả chung. */
export const describe = (p: Pick<ProductDetail, "description" | "web">) =>
  p.web?.blocks.flatMap((b) => (b.type === "text" ? b.text : [])).join(" ") || p.description;

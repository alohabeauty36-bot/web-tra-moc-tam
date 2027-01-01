import type { Place } from "@/lib/utils/places";
import { NO_PLACE } from "@/lib/utils/places";
import { stored } from "./stored";

/** Mã các món khách bấm yêu thích, mới nhất trước. */
export const favorites = stored<string[]>("yeu-thich", []);
export const toggleFavorite = (id: string) =>
  favorites.set((old) => (old.includes(id) ? old.filter((x) => x !== id) : [id, ...old].slice(0, 200)));

export type Receiver = { name: string; phone: string; place: Place };
/** Thông tin nhận hàng khách lưu sẵn, chỉ nằm trên máy khách. */
export const receiver = stored<Receiver>("nguoi-nhan", { name: "", phone: "", place: NO_PLACE });

/** Quà khách bấm Đổi ở trang tài khoản, dùng cho lần đặt tới. */
export const chosenReward = stored<number | null>("qua-doi", null);

/** Mã của bạn bè đã gửi link, gửi kèm đơn đầu tiên. */
export const inviter = stored<string>("gioi-thieu", "");

/** Mã của lần đặt chưa biết kết quả. */
export const pendingRef = stored<string>("dat-dang-do", "");
export const newRef = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

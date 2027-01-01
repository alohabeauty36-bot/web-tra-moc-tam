import { useSyncExternalStore } from "react";

/**
 * Một giá trị lưu trên trình duyệt của khách, mọi thành phần đang dùng cùng cập nhật, kể cả ở tab khác.
 * Lúc máy chủ vẽ trang thì luôn là fallback.
 */
export function stored<T>(key: string, fallback: T) {
  const name = `tmt.${key}`;
  let raw: string | null | undefined;
  let value = fallback;
  const listeners = new Set<() => void>();

  const read = () => {
    let now: string | null = null;
    try {
      now = localStorage.getItem(name);
    } catch {
      return value; // trình duyệt chặn lưu: vẫn dùng được tới khi đóng trang
    }
    if (now !== raw) {
      raw = now;
      try {
        value = now === null ? fallback : (JSON.parse(now) as T);
      } catch {
        value = fallback;
      }
    }
    return value;
  };
  const set = (next: T | ((old: T) => T)) => {
    value = typeof next === "function" ? (next as (old: T) => T)(read()) : next;
    try {
      raw = JSON.stringify(value);
      localStorage.setItem(name, raw);
    } catch {
      // xem chú thích ở read
    }
    listeners.forEach((tell) => tell());
  };
  const subscribe = (tell: () => void) => {
    const other = (e: StorageEvent) => (e.key === name || e.key === null) && tell();
    listeners.add(tell);
    window.addEventListener("storage", other);
    return () => {
      listeners.delete(tell);
      window.removeEventListener("storage", other);
    };
  };
  return { get: read, set, use: () => useSyncExternalStore(subscribe, read, () => fallback) };
}

const nothing = () => () => {};
/** false khi máy chủ vẽ và ngay lúc trang vừa mở, true khi đã đọc được dữ liệu lưu trên trình duyệt. */
export const useReady = () =>
  useSyncExternalStore(
    nothing,
    () => true,
    () => false,
  );

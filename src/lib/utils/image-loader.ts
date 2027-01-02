/**
 * Web tĩnh không có máy chủ thu nhỏ ảnh. Ảnh Google Drive được deploy/anh.mjs chép sẵn vào /anh/ theo từng cỡ.
 * Ảnh chưa chép (sản phẩm vừa thêm) thì .htaccess chuyển sang Google Drive, nên vẫn hiện.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return copyOf(src, width, "webp");
}

/** Ảnh lớn cho Google (webp) và cho Facebook, Zalo khi chia sẻ link (jpg, vì không phải ứng dụng nào cũng đọc được webp). */
export const copyOf = (src: string, width = 1280, type: "webp" | "jpg" = "webp") => {
  const id = /^https:\/\/drive\.google\.com\/thumbnail\?(?:.*&)?id=([\w-]+)/.exec(src)?.[1];
  return id ? `/anh/${id}-${width}.${type}` : src;
};

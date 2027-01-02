import { SITE, STATIC } from "@/config/site";
import { copyOf } from "@/lib/utils/image-loader";

/**
 * Địa chỉ ảnh đưa cho Google và mạng xã hội. Google Drive không cho máy tìm kiếm đọc,
 * nên web tĩnh đưa bản ảnh đã chép về web.
 */
export function publicImage(src: string, type: "webp" | "jpg" = "webp") {
  const at = STATIC ? copyOf(src, 1280, type) : src;
  return at.startsWith("/") ? SITE.url + at : at;
}

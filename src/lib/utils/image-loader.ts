/** Web tĩnh không có máy chủ thu nhỏ ảnh, nên xin Google Drive đúng cỡ cần dùng. Ảnh trong web thì giữ nguyên. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("https://drive.google.com/thumbnail")) return src;
  const url = new URL(src);
  url.searchParams.set("sz", `w${width}`);
  return url.href;
}

/**
 * Địa chỉ kiểu cũ nhiều cấp chuyển hẳn sang địa chỉ một cấp có đuôi .html. Dùng chung cho next.config.ts (web chạy bằng Node.js)
 * và deploy/xuat-html.mjs (web tĩnh, ghi vào .htaccess). ":a(mẫu)" ở from là phần được chép sang ":a" ở to; ":n" là số cũ, bỏ đi.
 */
const slug = "[a-z0-9-]+";
const account = {
  diem: "diem-va-qua",
  "ma-giam-gia": "ma-giam-gia",
  "vong-quay": "vong-quay",
  "yeu-thich": "yeu-thich",
  "danh-gia": "danh-gia-cua-toi",
  "dia-chi": "dia-chi-nhan-hang",
  "gioi-thieu": "gioi-thieu-ban-be",
};

export const REDIRECTS: { from: string; to: string }[] = [
  ...["san-pham", "giam-gia", "tin-tuc"].map((p) => ({ from: `/${p}/trang/:a(\\d+)`, to: `/${p}-trang-:a.html` })),
  { from: `/danh-muc/:a(${slug})-:n(\\d+)/trang/:b(\\d+)`, to: "/:a-trang-:b.html" },
  { from: `/danh-muc/:a(${slug})-:n(\\d+)`, to: "/:a.html" },
  { from: `/tin-tuc/chu-de/:a(${slug})/trang/:b(\\d+)`, to: "/:a-trang-:b.html" },
  { from: `/tin-tuc/chu-de/:a(${slug})`, to: "/:a.html" },
  { from: `/tin-tuc/:a(${slug})-:n(\\d+)`, to: "/:a.html" },
  { from: `/san-pham/:a(${slug})`, to: "/:a.html" },
  { from: `/chinh-sach/:a(${slug})`, to: "/chinh-sach-:a.html" },
  { from: "/don-hang/xem", to: "/xem-don-hang.html" },
  ...Object.entries(account).map(([from, to]) => ({ from: `/tai-khoan/${from}`, to: `/${to}.html` })),
  // Gõ thiếu đuôi .html
  { from: `/:a(${slug})`, to: "/:a.html" },
];

/** Viết lại thành dòng RewriteRule của Apache: nhận cả địa chỉ có dấu / cuối. */
export const toApache = ({ from, to }: { from: string; to: string }) => {
  const names = [...from.matchAll(/:([a-z])\(/g)].map((m) => m[1] ?? "");
  const target = to.replace(/:([a-z])/g, (_, name: string) => `$${names.indexOf(name) + 1}`);
  return `RewriteRule ^${from.slice(1).replace(/:[a-z]\(/g, "(")}/?$ ${target} [R=301,L]`;
};

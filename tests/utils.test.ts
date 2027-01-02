import assert from "node:assert/strict";
import { test } from "node:test";
import { otherHost } from "../src/config/headers.ts";
import { REDIRECTS, toApache } from "../src/config/redirects.ts";
import { clip, date, dateTime, money, percentOff, score } from "../src/lib/utils/format.ts";
import { addressText, type Province } from "../src/lib/utils/places.ts";
import imageLoader, { copyOf } from "../src/lib/utils/image-loader.ts";
import {
  articlePath,
  categoryPath,
  orderPath,
  pagePath,
  productPath,
  safePath,
  slugify,
  splitPage,
} from "../src/lib/utils/urls.ts";
import { checkoutSchema, errorsOf, lookupSchema } from "../src/lib/validations/checkout.ts";

test("tiền, phần trăm, điểm sao", () => {
  assert.equal(money(1_240_000), "1.240.000đ");
  assert.equal(money(-30_000), "-30.000đ");
  assert.equal(percentOff(72_000, 90_000), 20);
  assert.equal(percentOff(90_000, null), 0);
  assert.equal(score(4.9), "4,9");
});
test("ngày giờ luôn theo giờ Việt Nam", () => {
  assert.equal(date("2026-12-31T18:00:00Z"), "01/01/2027");
  assert.equal(dateTime("2026-12-31T02:22:00Z"), "09:22, 31/12/2026");
});
test("cắt mô tả ở chỗ hết từ", () => {
  assert.equal(clip("một hai ba bốn", 9), "một hai…");
  assert.equal(clip(" một \n hai "), "một hai");
});
test("địa chỉ trang một cấp, đuôi .html", () => {
  assert.equal(slugify("Ấm, bình Đẹp!"), "am-binh-dep");
  assert.equal(productPath({ id: "tra-1", slug: "tra-dinh-lang" }), "/tra-dinh-lang.html");
  assert.equal(productPath({ id: "TRA.1" }), "/tra-1.html");
  assert.equal(categoryPath({ id: 9, name: "Ấm, bình", slug: "am-tra" }), "/am-tra.html");
  // Máy chủ bản cũ chưa gửi slug
  assert.equal(categoryPath({ id: 9, name: "Ấm, bình" }), "/am-binh-9.html");
  assert.equal(articlePath({ id: 2, title: "???" }), "/2.html");
  assert.equal(orderPath("DH12"), "/xem-don-hang.html?ma=DH12");
});
test("trang 2 trở đi nằm ngay trong tên, tách lại được", () => {
  assert.equal(pagePath("/san-pham.html", 1), "/san-pham.html");
  assert.equal(pagePath("/san-pham.html", 3), "/san-pham-trang-3.html");
  assert.deepEqual(splitPage("/san-pham-trang-3.html"), { base: "/san-pham.html", page: 3 });
  assert.deepEqual(splitPage("/tra-trang-1.html"), { base: "/tra-trang-1.html", page: 1 });
});
test("địa chỉ nhiều cấp kiểu cũ chuyển sang một cấp", () => {
  const go = (path: string) => {
    for (const line of REDIRECTS.map(toApache)) {
      const [, from = "", to = ""] = line.split(" ");
      const m = new RegExp(from).exec(path);
      if (m) return to.replace(/\$(\d)/g, (_, n: string) => m[Number(n)] ?? "");
    }
  };
  assert.equal(go("san-pham/tra-dinh-lang/"), "/tra-dinh-lang.html");
  assert.equal(go("san-pham/trang/2/"), "/san-pham-trang-2.html");
  assert.equal(go("danh-muc/am-binh-9/trang/2"), "/am-binh-trang-2.html");
  assert.equal(go("tin-tuc/cay-sen-2026-1/"), "/cay-sen-2026.html");
  assert.equal(go("tin-tuc/chu-de/co-cay/"), "/co-cay.html");
  assert.equal(go("tai-khoan/diem/"), "/diem-va-qua.html");
  assert.equal(go("gio-hang"), "/gio-hang.html");
});
test("đăng nhập xong không bị đưa sang web lạ", () => {
  assert.equal(safePath("/gio-hang", "/"), "/gio-hang");
  for (const bad of ["//xau.vn", "https://xau.vn", "/\\xau.vn", "javascript:alert(1)", "", null])
    assert.equal(safePath(bad, "/"), "/");
});
test("địa chỉ giao kết thúc bằng tên tỉnh thành", () => {
  const list: Province[] = [["79", "Thành phố Hồ Chí Minh", [["1", "Phường Sài Gòn"]]]];
  assert.equal(
    addressText(list, { province: "79", ward: "1", street: " 12 Yersin " }),
    "12 Yersin, Phường Sài Gòn, Thành phố Hồ Chí Minh",
  );
  assert.equal(addressText(list, { province: "79", ward: "", street: "12" }), "");
});
test("kiểm tra ô nhập khi đặt hàng", () => {
  const good = { name: "Lan", phone: "+84 912 345 678", province: "79", ward: "1", street: "12", note: "" };
  const ok = checkoutSchema.safeParse(good);
  assert.equal(ok.success && ok.data.phone, "0912345678");
  const bad = checkoutSchema.safeParse({ ...good, name: " ", phone: "12" });
  assert.ok(!bad.success);
  assert.deepEqual(Object.keys(errorsOf(bad.error)).sort(), ["name", "phone"]);
  const code = lookupSchema.safeParse({ code: " dh27 01012477", phone: "0912345678" });
  assert.equal(code.success && code.data.code, "DH2701012477");
});

test("ảnh Google Drive lấy bản đã chép vào web, ảnh khác giữ nguyên", () => {
  assert.equal(
    imageLoader({ src: "https://drive.google.com/thumbnail?id=a_B-1&sz=w1000", width: 384 }),
    "/anh/a_B-1-384.webp",
  );
  assert.equal(imageLoader({ src: "/hinh/a.webp", width: 384 }), "/hinh/a.webp");
  assert.equal(copyOf("https://drive.google.com/thumbnail?id=a_B-1&sz=w1000", 1280, "jpg"), "/anh/a_B-1-1280.jpg");
});

test("bản www và không www về một địa chỉ", () => {
  assert.equal(otherHost("https://tenmien.vn"), "www.tenmien.vn");
  assert.equal(otherHost("https://www.tenmien.vn"), "tenmien.vn");
  assert.equal(otherHost("http://localhost:3000"), null);
});

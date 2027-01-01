import assert from "node:assert/strict";
import { test } from "node:test";
import { clip, date, dateTime, money, percentOff, score } from "../src/lib/utils/format.ts";
import { addressText, type Province } from "../src/lib/utils/places.ts";
import { articlePath, categoryPath, idOf, pagePath, safePath, slugify } from "../src/lib/utils/urls.ts";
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
test("địa chỉ trang không dấu, tìm lại được theo số ở cuối", () => {
  assert.equal(slugify("Ấm, bình Đẹp!"), "am-binh-dep");
  assert.equal(categoryPath({ id: 9, name: "Ấm, bình" }), "/danh-muc/am-binh-9");
  assert.equal(articlePath({ id: 2, title: "???" }), "/tin-tuc/2");
  assert.equal(idOf("am-binh-9"), 9);
  assert.equal(idOf("am-binh"), null);
  assert.equal(pagePath("/san-pham", 1), "/san-pham");
  assert.equal(pagePath("/san-pham", 3), "/san-pham/trang/3");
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

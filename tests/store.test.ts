import assert from "node:assert/strict";
import { test } from "node:test";
import { describe } from "../src/lib/store/description.ts";
import { filterProducts, searchProducts, type Filters } from "../src/lib/store/filters.ts";
import { bestCoupon, couponReason, firstDiscount, isSameOrder, previewTotals } from "../src/lib/store/totals.ts";
import { middles, nextAngle } from "../src/lib/store/wheel.ts";
import type { Coupon, NewOrder, Order, Product, Store } from "../src/types/store.ts";

const store: Store = {
  name: "Trà",
  phone: "",
  shipping_fee: 30_000,
  free_ship_from: 300_000,
  shipping_zones: [{ name: "Nội thành", fee: 15_000, provinces: ["79"] }],
};
const coupon = (code: string, discount: number, min_goods = 0): Coupon => ({
  code,
  name: "",
  discount,
  min_goods,
  ends_at: null,
  mine: false,
});

test("phí giao theo tỉnh thành, chưa chọn thì chưa biết phí", () => {
  assert.equal(previewTotals(store, 100_000, { province: "79" }).total, 115_000);
  assert.equal(previewTotals(store, 100_000, { province: "01" }).total, 130_000);
  const unknown = previewTotals(store, 100_000, { province: "" });
  assert.equal(unknown.unknownFee, true);
  assert.equal(unknown.total, 100_000);
});
test("miễn phí giao tính trên tiền hàng sau khi giảm", () => {
  assert.equal(previewTotals(store, 310_000, { province: "79" }).fee, 0);
  assert.equal(previewTotals(store, 310_000, { province: "79", coupon: coupon("A", 20_000) }).fee, 15_000);
});
test("mỗi đơn chỉ dùng một ưu đãi", () => {
  const offer = { discount: 20_000, min_goods: 50_000 };
  assert.equal(previewTotals(store, 100_000, { province: "79", offer }).first, 20_000);
  const withCoupon = previewTotals(store, 100_000, { province: "79", offer, coupon: coupon("A", 30_000) });
  assert.equal(withCoupon.first, 0);
  assert.equal(withCoupon.total, 85_000);
  assert.equal(firstDiscount(15_000, { discount: 20_000, min_goods: 0 }), 0, "không giảm hết tiền hàng");
});
test("chọn mã giảm nhiều nhất trong các mã dùng được", () => {
  const list = [coupon("NHO", 10_000), coupon("LON", 50_000, 500_000), coupon("VUA", 30_000, 200_000)];
  assert.equal(bestCoupon(list, 250_000, 0)?.code, "VUA");
  assert.equal(bestCoupon(list, 250_000, 30_000), undefined, "ưu đãi đơn đầu đã giảm bằng thì thôi");
  assert.match(couponReason(list[1]!, 450_000, 0), /Mua thêm 50\.000đ/);
});
test("nhận ra đơn cũ khi bấm lại sau lúc mất mạng", () => {
  const receiver = { name: "Lan", phone: "0912345678", address: "12 ngõ 3" };
  const sent: NewOrder = { ref: "x", method: "cod", items: [{ product_id: "a", quantity: 1 }], receiver, note: "" };
  const got = {
    status: "new",
    method: "cod",
    items: [{ product_id: "a", quantity: 1 }],
    receiver,
    note: "",
    reward: null,
  } as unknown as Order;
  assert.equal(isSameOrder(sent, got), true);
  assert.equal(isSameOrder({ ...sent, items: [{ product_id: "a", quantity: 2 }] }, got), false);
});

const item = (id: string, name: string, price: number, more: Partial<Product> = {}): Product => ({
  id,
  name,
  price,
  image: "",
  in_stock: true,
  product_line: "Trà",
  ...more,
});
const products = [
  item("sen", "Trà sen Tây Hồ", 72_000, { old_price: 90_000 }),
  item("am", "Ấm đất nung", 389_000, { product_line: "Ấm, bình" }),
  item("nhai", "Trà nhài", 300_000, { in_stock: false }),
];
const none: Filters = { lines: [], prices: [], sale: false, stock: false, sort: "ban-chay" };
const ids = (f: Partial<Filters>) => filterProducts(products, { ...none, ...f }).map((p) => p.id);

test("lọc và sắp xếp", () => {
  assert.deepEqual(ids({ prices: ["100-300"] }), ["nhai"]);
  assert.deepEqual(ids({ lines: ["Trà"], stock: true }), ["sen"]);
  assert.deepEqual(ids({ sale: true }), ["sen"]);
  assert.deepEqual(ids({ sort: "gia-cao" }), ["am", "nhai", "sen"]);
});
test("tìm không cần gõ dấu", () => {
  assert.deepEqual(
    searchProducts(products, "tra tay ho").map((p) => p.id),
    ["sen"],
  );
  assert.deepEqual(
    searchProducts(products, "ẤM đất").map((p) => p.id),
    ["am"],
  );
  assert.deepEqual(searchProducts(products, "  "), []);
});

test("vòng quay dừng đúng ô đã trúng và luôn quay tới", () => {
  const prizes = [
    { discount: 10_000, min_goods: 0, rate: 50 },
    { discount: 20_000, min_goods: 0, rate: 30 },
    { discount: 50_000, min_goods: 0, rate: 20 },
  ];
  assert.deepEqual(middles(prizes), [90, 234, 324]);
  let angle = 0;
  for (const slot of [2, 0, 1, 1]) {
    const next = nextAngle(angle, prizes, slot);
    assert.ok(next - angle >= 360 * 4);
    assert.ok(Math.abs((next + middles(prizes)[slot]!) % 360) < 1e-9, "ô trúng nằm ở đỉnh");
    angle = next;
  }
});

test("mô tả cho Google lấy bản viết riêng cho web, chưa có thì dùng mô tả chung", () => {
  const old = { description: "Mô tả Shopee." };
  assert.equal(describe(old), "Mô tả Shopee.");
  assert.equal(describe({ ...old, web: { blocks: [], faqs: [] } }), "Mô tả Shopee.");
  const blocks = [
    { type: "heading" as const, text: "Cách pha" },
    { type: "text" as const, text: "Sen Tây Hồ." },
  ];
  assert.equal(describe({ ...old, web: { blocks, faqs: [] } }), "Sen Tây Hồ.");
});

import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

process.env.NEXT_PUBLIC_SITE_URL = "https://tenmien.vn";
process.env.NEXT_PUBLIC_API_URL = "https://api.tenmien.vn/v1";
// Node không hiểu "@/..." của Next.js
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href : name, context),
});
const { siteOf, siteColors, shows, sectionOf } = await import("../src/lib/store/site.ts");
const store = { name: "Cửa hàng A", phone: "0900 000 000", shipping_fee: 0 };

test("máy chủ bản cũ không gửi cài đặt giao diện thì mọi phần vẫn hiện", () => {
  const site = siteOf(store);
  assert.equal(site.name, "Cửa hàng A");
  assert.equal(site.zalo, "https://zalo.me/0900000000");
  assert.ok(site.sections.length === 6 && site.sections.every((s) => s.on));
  assert.equal(siteColors(site), "");
  assert.equal(siteOf(null).name, "Trà Mộc Tâm");
});

test("cài đặt ở trang quản trị đè lên giá trị có sẵn, ô trống thì không", () => {
  const web = { ...siteOf(store), name: "Mộc", tagline: "", color: "#7a1f1f", hidden: ["zalo" as const] };
  const site = siteOf({ ...store, web: { ...web, sections: [{ key: "best", on: true, title: "Hay mua" }] } });
  assert.equal(site.name, "Mộc");
  assert.equal(site.tagline, "Trà, cà phê, bánh mứt và quà tặng");
  assert.equal(site.zalo, "");
  assert.equal(shows(site, "zalo"), false);
  assert.deepEqual([sectionOf(site, "best").title, sectionOf(site, "news").on], ["Hay mua", false]);
  assert.match(siteColors(site), /^:root\{--color-green:#7a1f1f;/);
});

test("màu sai dạng không lọt vào CSS", () => {
  assert.equal(siteColors({ ...siteOf(store), color: "red}body{display:none" }), "");
});

test("máy chủ bản cũ không gửi logo thì để trống, không thành undefined", () => {
  assert.equal(siteOf(store).logo, "");
});

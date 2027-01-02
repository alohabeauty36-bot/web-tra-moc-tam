/** Máy chủ App Shoppe giả, đủ để GitHub thử xuất web ra HTML: node tests/may-chu-gia.mjs rồi gọi http://localhost:8787/v1 */
import { createServer } from "node:http";

const at = "2027-01-01T08:00:00+07:00";
const product = (n) => ({
  id: `tra-${n}`,
  name: `Trà ${n}`,
  price: 50000 + n,
  ...(n === 1 && { old_price: 90000 }),
  image: "https://drive.google.com/thumbnail?id=anh&sz=w1000",
  product_line: "Trà",
  in_stock: true,
  sold: n,
});
const web = { blocks: [{ type: "text", text: "Mô tả riêng." }], faqs: [{ q: "Pha sao?", a: "250 ml nước." }] };
const detail = (n) => ({
  ...product(n),
  description: "Trà thử.",
  images: [product(n).image],
  web: n === 1 ? web : undefined,
});
const card = {
  id: 1,
  title: "Cây sen",
  summary: "",
  image: "",
  topic: "co-cay",
  topic_name: "Cỏ cây",
  published_at: at,
};
const list = (items, more) => ({ page: 1, total_pages: 1, items, ...more });
const routes = {
  "/store": { name: "Trà Mộc Tâm", phone: "0900000000", free_ship_from: 300000, wheel: null },
  "/store/categories": {
    items: [{ id: 1, name: "Trà", web: { title: "Trà hoa", description: "", blocks: web.blocks } }],
  },
  "/store/banners": { items: [] },
  "/store/best-sellers": { items: [product(1)] },
  "/store/products": list(Array.from({ length: 13 }, (_, i) => product(i + 1))),
  "/store/articles": list([card], { topics: [{ id: "co-cay", name: "Cỏ cây", count: 1 }] }),
  "/store/articles/1": { ...card, blocks: [{ type: "text", text: "Bài thử." }], source: "" },
};

createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname.replace(/^\/v1/, "");
  const one = /^\/store\/products\/tra-(\d+)(\/reviews)?$/.exec(path);
  const body = one ? (one[2] ? list([], { summary: { total: 0, average: 0 } }) : detail(Number(one[1]))) : routes[path];
  res.writeHead(body ? 200 : 404, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body ?? { error: { code: "NOT_FOUND", message: "Không có." } }));
}).listen(8787);

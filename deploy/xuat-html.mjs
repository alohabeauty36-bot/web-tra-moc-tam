/**
 * Xuất web ra file HTML cho hosting chỉ có PHP và HTML: thư mục web-html và file web-html.zip.
 * Máy Windows bấm đúp dong-goi.bat; máy khác gõ: npm run build:html. GitHub cũng chạy file này (.github/workflows/web.yml).
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { otherHost, securityHeaders } from "../src/config/headers.ts";
import { REDIRECTS, toApache } from "../src/config/redirects.ts";
import { ask, checkApi, ENV, install, makeEnv, readEnv, ROOT, stop, win } from "./chung.mjs";

const OUT = join(ROOT, "web-html");
const ZIP = join(ROOT, "web-html.zip");
const DOMAIN = "TEN_MIEN_WEB";

/** Gõ "tenmien.vn" cũng được. */
const fullSite = (typed) => {
  const s = typed.trim();
  const url = s && URL.parse(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  return url && (url.hostname.includes(".") || url.hostname === "localhost") ? url.origin : "";
};

let site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
let api = process.env.NEXT_PUBLIC_API_URL ?? "";
if (!site || !api) {
  if (!existsSync(ENV)) await makeEnv();
  api ||= readEnv("NEXT_PUBLIC_API_URL");
  site ||= fullSite(readEnv(DOMAIN));
  while (!site) {
    site = fullSite(await ask("Gõ tên miền của web, ví dụ tenmien.vn (có www hay không thì chọn một và dùng mãi): "));
    if (!site) continue;
    const text = readFileSync(ENV, "utf8").replace(new RegExp(`^${DOMAIN}=.*\\r?\\n?`, "m"), "");
    writeFileSync(ENV, `${text.trimEnd()}\n${DOMAIN}=${site}\n`);
  }
}
console.log(`\nWeb: ${site}\nMáy chủ API: ${api}`);
if (!process.env.CI) {
  const problem = await checkApi(api, site);
  if (problem) console.log(`\nCHÚ Ý: ${problem}`);
  install();
}

rmSync(OUT, { recursive: true, force: true });
rmSync(ZIP, { force: true });
// Dữ liệu lần trước còn nhớ ở đây, để lại thì trang ra giá cũ
rmSync(join(ROOT, ".next/cache"), { recursive: true, force: true });
const build = spawnSync(process.execPath, [join(ROOT, "node_modules/next/dist/bin/next"), "build"], {
  cwd: ROOT,
  stdio: "inherit",
  env: { ...process.env, WEB_TINH: "1", NEXT_PUBLIC_SITE_URL: site, NEXT_PUBLIC_API_URL: api },
});
if (build.status !== 0)
  stop(
    "Chưa xuất được web, web đang chạy trên hosting không bị ảnh hưởng. Xem dòng lỗi ở trên. Hay gặp: máy chủ API không trả lời, hoặc cửa hàng đang tắt ở trang quản trị.",
  );

for (const copy of ["404", "_not-found"]) rmSync(join(OUT, copy), { recursive: true, force: true }); // đã có 404.html

// Next.js xuất trang /tra.html thành file tra.html.html, kèm thư mục tra.html chứa dữ liệu tải trước khi khách sắp bấm link.
// Đổi về đúng tên tra.html; thư mục kia dời vào _next/trang, .htaccess dẫn tới đó.
mkdirSync(join(OUT, "_next/trang"));
for (const file of readdirSync(OUT).filter((f) => f.endsWith(".html.html"))) {
  const page = file.slice(0, -5);
  if (existsSync(join(OUT, page))) renameSync(join(OUT, page), join(OUT, "_next/trang", page));
  renameSync(join(OUT, file), join(OUT, page));
}

// Nạp sau khi cài thư viện, vì file này cần sharp
const { copyImages } = await import("./anh.mjs");
await copyImages(ROOT, OUT);

// Cấu hình cho Apache, LiteSpeed
const { protocol, host } = new URL(site);
const esc = (text) => text.replaceAll(".", "\\.");
const www = otherHost(site);
const redirects = [
  ...(www ? [`RewriteCond %{HTTP_HOST} ^${esc(www)}$ [NC]`, `RewriteRule ^(.*)$ ${site}/$1 [R=301,L]`] : []),
  ...(protocol === "https:"
    ? [
        `RewriteCond %{HTTP_HOST} ^${esc(host)}$ [NC]`,
        "RewriteCond %{HTTPS} !=on",
        "RewriteCond %{HTTP:X-Forwarded-Proto} !=https",
        `RewriteRule ^(.*)$ ${site}/$1 [R=301,L]`,
      ]
    : []),
];
// Đường dẫn đã đổi ở trang quản trị. Máy chủ bản cũ chưa có phần này thì bỏ qua.
const moved = await fetch(`${api}/store/web/moved`, { signal: AbortSignal.timeout(15_000) })
  .then((r) => (r.ok ? r.json() : { items: [] }))
  .catch(() => ({ items: [] }));
const old = [
  ...moved.items
    .filter((m) => [m.from, m.to].every((slug) => /^[a-z0-9-]+$/.test(slug)))
    .map((m) => `RewriteRule ^${m.from}((?:-trang-\\d+)?)\\.html$ /${m.to}$1.html [R=301,L,E=doi_link:1]`),
  ...REDIRECTS.slice(0, -1).map(toApache),
  "RewriteCond %{DOCUMENT_ROOT}/$1.html -f",
  ...REDIRECTS.slice(-1).map(toApache),
];
const headers = securityHeaders(site, api).map(({ key, value }) => `Header set ${key} "${value}"`);
const fill = { REDIRECTS: [...redirects, ...old], HEADERS: headers };
writeFileSync(
  join(OUT, ".htaccess"),
  readFileSync(join(ROOT, "deploy/htaccess.mau"), "utf8").replace(/^( *)# \{(\w+)\}$/gm, (_, pad, name) =>
    fill[name].map((line) => pad + line).join("\n"),
  ),
);
copyFileSync(join(ROOT, "deploy/khong-thay.php"), join(OUT, "khong-thay.php"));

if (!process.env.CI) {
  const zip = win
    ? spawnSync("tar", ["-a", "-c", "-f", ZIP, "-C", OUT, "."], { stdio: "inherit" })
    : spawnSync("zip", ["-qr", ZIP, "."], { cwd: OUT, stdio: "inherit" });
  console.log(
    zip.status === 0
      ? "\nXong. Tải file web-html.zip lên thư mục public_html trên hosting rồi giải nén tại đó, chọn ghi đè."
      : "\nXong. Tải mọi thứ bên trong thư mục web-html lên public_html trên hosting, kể cả file .htaccess.",
  );
}

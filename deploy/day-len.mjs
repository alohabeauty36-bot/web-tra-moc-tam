/**
 * Đẩy thư mục web-html lên hosting qua FTPS, chỉ gửi file đã đổi. GitHub chạy file này sau khi xuất web.
 * Cần các biến FTP_HOST, FTP_USER, FTP_PASSWORD, FTP_DIR (ví dụ public_html).
 * Danh sách file đã đẩy nằm ở .web-files.json trên hosting; chỉ xóa file có trong danh sách đó, không đụng file khác.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { ROOT, stop } from "./chung.mjs";

const OUT = join(ROOT, "web-html");
const LIST = ".web-files.json";
const BATCH = 100;
const ERRORS = {
  6: "Không tìm thấy máy chủ FTP. Kiểm tra FTP_HOST.",
  7: "Không nối được máy chủ FTP. Kiểm tra FTP_HOST.",
  9: "Không vào được thư mục trên hosting. Kiểm tra FTP_DIR.",
  28: "Máy chủ FTP không trả lời. Chạy lại sau ít phút.",
  60: "Chứng chỉ của máy chủ FTP không khớp tên. Điền FTP_HOST đúng như tên máy chủ FTP ghi ở trang quản lý hosting.",
  64: "Hosting không hỗ trợ FTPS. Hỏi hosting cách bật FTPS.",
  67: "Sai tài khoản hoặc mật khẩu FTP. Kiểm tra FTP_USER, FTP_PASSWORD.",
};
const MISSING = 78;

const { FTP_HOST = "", FTP_USER = "", FTP_PASSWORD = "", FTP_DIR = "" } = process.env;
if (!FTP_HOST || !FTP_USER || !FTP_PASSWORD || !FTP_DIR.trim())
  stop("Thiếu FTP_HOST, FTP_USER, FTP_PASSWORD hoặc FTP_DIR. Xem docs/DUA-LEN-MANG.md, cách A.");
const host = FTP_HOST.trim()
  .replace(/^ftps?:\/\//, "")
  .replace(/\/.*$/, "");
const dir = FTP_DIR.trim()
  .replaceAll("\\", "/")
  .replace(/^\/+|\/+$/g, "");
const remote = (file) => [dir, file].filter(Boolean).join("/");
const url = (file) => `ftp://${host}/${remote(file).split("/").map(encodeURIComponent).join("/")}`;
const quote = (text) => `"${text.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;

const tmp = mkdtempSync(join(tmpdir(), "web-"));
process.on("exit", () => rmSync(tmp, { recursive: true, force: true }));

/** Lệnh đi qua đầu vào chuẩn nên mật khẩu không nằm trên dòng lệnh, không in ra nhật ký. */
function curl(lines) {
  const common = [`user = ${quote(`${FTP_USER}:${FTP_PASSWORD}`)}`, "ssl-reqd", "globoff", "connect-timeout = 20"];
  const r = spawnSync("curl", ["-sS", "--speed-limit", "1", "--speed-time", "60", "-K", "-"], {
    input: [...common, ...lines].join("\n"),
    encoding: "utf8",
  });
  return { code: r.status ?? 1, text: r.stderr };
}
const must = (r) => r.code && stop(`${ERRORS[r.code] ?? "Hosting từ chối. Chạy lại để thử tiếp."}\n${r.text}`);

/** Nội dung file trên hosting, null là không có. */
function download(file) {
  const to = join(tmp, "tai-ve");
  rmSync(to, { force: true });
  const r = curl([`url = ${quote(url(file))}`, `output = ${quote(to)}`]);
  if (r.code === MISSING) return null;
  must(r);
  return readFileSync(to);
}
function upload(files) {
  for (let i = 0; i < files.length; i += BATCH) {
    const pairs = files
      .slice(i, i + BATCH)
      .flatMap(({ from, to }) => [`upload-file = ${quote(from)}`, `url = ${quote(url(to))}`]);
    must(curl(["ftp-create-dirs", "parallel", "parallel-max = 4", "fail-early", ...pairs]));
    if (files.length > BATCH) console.log(`Đã đẩy ${Math.min(i + BATCH, files.length)}/${files.length} file`);
  }
}

const now = {};
for (const entry of readdirSync(OUT, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const name = path.slice(OUT.length + 1).replaceAll(sep, "/");
  now[name] = createHash("sha256").update(readFileSync(path)).digest("base64url");
}
const products = (files) =>
  Object.keys(files).filter((f) => /^san-pham\/(?!trang\/)[^/]+\/index\.html$/.test(f)).length;

const list = download(LIST);
const old = list ? JSON.parse(list.toString()) : {};
if (!products(now) && products(old))
  stop(
    "Máy chủ API không trả về sản phẩm nào nên không đẩy, để web đang chạy không bị trống. Kiểm tra hàng đang bán ở trang quản trị.",
  );
if (!list) {
  if (download("index.php") || download("artisan"))
    stop(`Thư mục ${dir} đang có một web PHP khác nên chưa đẩy gì. Chọn thư mục của tên miền bán hàng ở FTP_DIR.`);
  for (const name of [".htaccess", "index.html"]) {
    const before = download(name);
    if (!before) continue;
    const from = join(tmp, "giu-lai");
    writeFileSync(from, before);
    upload([{ from, to: `${name}.cu` }]);
    console.log(`Trên hosting đã có ${name}, giữ bản cũ ở ${name}.cu`);
  }
}

const changed = Object.keys(now).filter((f) => now[f] !== old[f]);
// Mã và ảnh lên trước, trang lên sau, để khách mở trang mới không bị thiếu mã
const late = (f) => (f === ".htaccess" ? 2 : /\.(html|txt|xml|php)$/.test(f) ? 1 : 0);
for (const turn of [0, 1, 2])
  upload(changed.filter((f) => late(f) === turn).map((f) => ({ from: join(OUT, f), to: f })));

// Giữ lại mã cũ trong _next vì có khách đang mở trang từ trước
const removed = Object.keys(old).filter((f) => !(f in now) && !f.startsWith("_next/"));
if (removed.length)
  must(
    curl([
      `url = ${quote(`ftp://${host}/`)}`,
      "head",
      'output = "/dev/null"',
      ...removed.map((f) => `quote = ${quote(`*DELE ${remote(f)}`)}`),
    ]),
  );

if (changed.length || removed.length) {
  const from = join(tmp, "danh-sach");
  writeFileSync(from, JSON.stringify(now));
  upload([{ from, to: LIST }]);
}
console.log(
  `Xong: đẩy ${changed.length} file, xóa ${removed.length} file, giữ nguyên ${Object.keys(now).length - changed.length} file.`,
);

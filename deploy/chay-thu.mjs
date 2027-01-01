/**
 * Chạy thử web trên máy. File chay-thu.bat và cai-dat.bat gọi file này; máy Mac, Linux thì gõ: node deploy/chay-thu.mjs
 * Không dùng thư viện nào, vì lúc này có thể chưa cài.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ENV = join(ROOT, ".env.local");
const SITE = "http://localhost:3000";
const win = process.platform === "win32";

const stop = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

/** Gõ "api.tenmien.vn" cũng được, tự thêm https:// và /v1. */
const fullApi = (typed) => {
  let s = typed.trim().replace(/\/+$/, "");
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = `${/^(localhost|127\.0\.0\.1)([:/]|$)/i.test(s) ? "http" : "https"}://${s}`;
  if (!URL.canParse(s)) return "";
  return /\/v1$/.test(s) ? s : `${s}/v1`;
};

const readEnv = (name) =>
  new RegExp(`^${name}=(.*)$`, "m")
    .exec(readFileSync(ENV, "utf8"))?.[1]
    ?.trim()
    .replace(/^(["'])(.*)\1$/, "$2") ?? "";

const ask = async (question) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer;
};

const makeEnv = async () => {
  console.log("Lần đầu chạy, cần địa chỉ máy chủ API của bạn (repo api_products).");
  let api = "";
  while (!api) api = fullApi(await ask("Gõ tên miền API, ví dụ api.tenmien.vn: "));
  const text = readFileSync(join(ROOT, ".env.example"), "utf8")
    .replace(/^NEXT_PUBLIC_SITE_URL=.*$/m, () => `NEXT_PUBLIC_SITE_URL=${SITE}`)
    .replace(/^NEXT_PUBLIC_API_URL=.*$/m, () => `NEXT_PUBLIC_API_URL=${api}`);
  writeFileSync(ENV, text);
  console.log("Đã lưu vào file .env.local.");
};

/** Hỏi thử máy chủ API để báo trước chỗ chưa đúng. Chỉ đọc, không ghi gì. */
const checkApi = async (api) => {
  const edit = "Sửa địa chỉ: bấm đúp cai-dat.bat, sửa dòng NEXT_PUBLIC_API_URL, lưu lại rồi chạy lại.";
  let res;
  try {
    res = await fetch(`${api}/store/web`, { headers: { Origin: SITE }, signal: AbortSignal.timeout(15000) });
  } catch {
    return `Không nối được ${api}. Kiểm tra mạng và tên miền API. ${edit}`;
  }
  const json = await res.json().catch(() => null);
  if (res.status === 404)
    return `${api} trả lời nhưng chưa có phần dành cho website. Cập nhật máy chủ api_products lên bản mới nhất, hoặc kiểm tra lại địa chỉ. ${edit}`;
  if (!res.ok)
    return `Máy chủ API báo lỗi ${res.status}. ${json?.error?.message ?? "Mở trang quản trị xem có lỗi gì không."}`;
  if (!json || !("google_client_id" in json)) return `${api} không phải máy chủ App Shoppe. ${edit}`;
  if (res.headers.get("access-control-allow-origin") !== SITE)
    return `Máy chủ API chưa cho web này đặt hàng. Mở trang quản trị, Bán lẻ, Cài đặt cửa hàng, Website bán hàng, điền ${SITE} vào ô Địa chỉ website rồi lưu. Chưa làm thì vẫn xem được sản phẩm, chỉ chưa đặt hàng và tra đơn được.`;
  return "";
};

const portFree = () =>
  new Promise((done) => {
    const s = createServer();
    s.once("error", () => done(false));
    s.listen(3000, () => s.close(() => done(true)));
  });

const install = () => {
  const mark = join(ROOT, "node_modules", ".package-lock.json");
  if (existsSync(mark) && statSync(mark).mtimeMs >= statSync(join(ROOT, "package-lock.json")).mtimeMs) return;
  console.log("\nĐang cài thư viện, lần đầu mất vài phút...");
  const r = spawnSync("npm ci --no-audit --no-fund", { cwd: ROOT, stdio: "inherit", shell: true });
  if (r.status !== 0) stop("Cài thư viện không xong. Kiểm tra mạng rồi chạy lại.");
};

const openWhenReady = async () => {
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const ok = await fetch(`${SITE}/robots.txt`).then(
      () => true,
      () => false,
    );
    if (!ok) continue;
    console.log(`\nWeb đang chạy ở ${SITE}. Đóng cửa sổ này là tắt web.\n`);
    if (win) spawn("cmd", ["/c", "start", "", SITE], { stdio: "ignore" });
    else if (process.platform === "darwin") spawn("open", [SITE], { stdio: "ignore" });
    return;
  }
};

const [major = 0, minor = 0] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 9))
  stop(
    `Node.js trên máy là bản ${process.versions.node}, cần từ 20.9. Tải bản LTS ở https://nodejs.org rồi cài đè lên.`,
  );

if (!existsSync(ENV)) await makeEnv();
if (process.argv.includes("--cai-dat")) process.exit(0);

const api = readEnv("NEXT_PUBLIC_API_URL");
console.log(`\nMáy chủ API: ${api}`);
const problem = await checkApi(api);
console.log(problem ? `\nCHÚ Ý: ${problem}` : "Nối máy chủ API: tốt.");
if (readEnv("NEXT_PUBLIC_SITE_URL") !== SITE)
  console.log(`\nCHÚ Ý: chạy trên máy thì dòng NEXT_PUBLIC_SITE_URL nên là ${SITE}. Sửa bằng cai-dat.bat.`);
if (!(await portFree())) stop("Cổng 3000 đang có chương trình khác dùng. Đóng cửa sổ chạy web trước đó rồi chạy lại.");

install();
console.log("\nĐang bật web...");
const web = spawn(process.execPath, [join(ROOT, "node_modules/next/dist/bin/next"), "dev", "-p", "3000"], {
  cwd: ROOT,
  stdio: "inherit",
});
web.on("exit", (code) => process.exit(code ?? 0));
void openWhenReady();

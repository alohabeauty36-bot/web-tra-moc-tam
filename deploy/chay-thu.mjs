/** Chạy thử web trên máy. File chay-thu.bat và cai-dat.bat gọi file này; máy Mac, Linux thì gõ: node deploy/chay-thu.mjs */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { checkApi, ENV, install, LOCAL, makeEnv, readEnv, ROOT, stop, win } from "./chung.mjs";

const portFree = () =>
  new Promise((done) => {
    const s = createServer();
    s.once("error", () => done(false));
    s.listen(3000, () => s.close(() => done(true)));
  });

const openWhenReady = async () => {
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const ok = await fetch(`${LOCAL}/robots.txt`).then(
      () => true,
      () => false,
    );
    if (!ok) continue;
    console.log(`\nWeb đang chạy ở ${LOCAL}. Đóng cửa sổ này là tắt web.\n`);
    if (win) spawn("cmd", ["/c", "start", "", LOCAL], { stdio: "ignore" });
    else if (process.platform === "darwin") spawn("open", [LOCAL], { stdio: "ignore" });
    return;
  }
};

if (!existsSync(ENV)) await makeEnv();
if (process.argv.includes("--cai-dat")) process.exit(0);

const api = readEnv("NEXT_PUBLIC_API_URL");
console.log(`\nMáy chủ API: ${api}`);
const problem = await checkApi(api, LOCAL);
console.log(problem ? `\nCHÚ Ý: ${problem}` : "Nối máy chủ API: tốt.");
if (readEnv("NEXT_PUBLIC_SITE_URL") !== LOCAL)
  console.log(`\nCHÚ Ý: chạy trên máy thì dòng NEXT_PUBLIC_SITE_URL nên là ${LOCAL}. Sửa bằng cai-dat.bat.`);
if (!(await portFree())) stop("Cổng 3000 đang có chương trình khác dùng. Đóng cửa sổ chạy web trước đó rồi chạy lại.");

install();
console.log("\nĐang bật web...");
const web = spawn(process.execPath, [join(ROOT, "node_modules/next/dist/bin/next"), "dev", "-p", "3000"], {
  cwd: ROOT,
  stdio: "inherit",
});
web.on("exit", (code) => process.exit(code ?? 0));
void openWhenReady();

/**
 * Chép ảnh Google Drive vào web tĩnh: tìm mọi /anh/<mã>-<cỡ>.webp hoặc .jpg trong các trang đã xuất, tải ảnh gốc rồi thu nhỏ.
 * Ảnh đã làm nằm ở .anh-da-lam để lần sau khỏi tải lại. Ảnh không tải được thì bỏ qua, .htaccess chuyển sang Google Drive.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const AT_ONCE = 6;
const LARGEST = 1600;

async function original(id) {
  const res = await fetch(`https://drive.google.com/thumbnail?id=${id}&sz=w${LARGEST}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(String(res.status));
  return Buffer.from(await res.arrayBuffer());
}

export async function copyImages(root, out) {
  const kept = join(root, ".anh-da-lam");
  const to = join(out, "anh");
  mkdirSync(kept, { recursive: true });
  mkdirSync(to, { recursive: true });

  const wanted = new Map();
  for (const file of readdirSync(out, { recursive: true })) {
    if (!file.endsWith(".html") || file.startsWith("_next")) continue;
    for (const [, id, size] of readFileSync(join(out, file), "utf8").matchAll(/\/anh\/([\w-]+)-(\d+\.(?:webp|jpg))/g))
      wanted.set(id, (wanted.get(id) ?? new Set()).add(size));
  }

  const queue = [...wanted];
  const missed = [];
  const work = async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [id, sizes] = next;
      const name = (size) => `${id}-${size}`;
      const todo = [...sizes].filter((w) => !existsSync(join(kept, name(w))));
      try {
        const source = todo.length ? await original(id) : null;
        for (const size of todo) {
          const half = join(kept, `${name(size)}.dang-lam`);
          const small = sharp(source)
            .rotate()
            .resize({ width: Number.parseInt(size, 10), withoutEnlargement: true });
          await (
            size.endsWith("jpg")
              ? small.flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true })
              : small.webp({ quality: 78 })
          ).toFile(half);
          renameSync(half, join(kept, name(size))); // tắt giữa chừng thì không để lại ảnh hỏng
        }
        for (const size of sizes) copyFileSync(join(kept, name(size)), join(to, name(size)));
      } catch {
        missed.push(id);
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  console.log(`\nĐã chép ${wanted.size - missed.length}/${wanted.size} ảnh vào web.`);
  if (missed.length)
    console.log(
      `CHÚ Ý: ${missed.length} ảnh không tải được, trang vẫn lấy từ Google Drive. Kiểm tra ảnh đã chia sẻ "Bất kỳ ai có đường liên kết": ${missed.slice(0, 5).join(", ")}`,
    );
}

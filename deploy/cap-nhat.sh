#!/usr/bin/env bash
# Cập nhật web trên VPS: lấy mã mới, dựng, bật lại. Dựng hỏng thì trả lại bản đang chạy.
# Chạy bằng tài khoản web, trong thư mục web: bash deploy/cap-nhat.sh
set -euo pipefail
cd "$(dirname "$0")/.."

lock_before=$(sha256sum package-lock.json)
git pull --ff-only
if [ "$lock_before" != "$(sha256sum package-lock.json)" ] || [ ! -d node_modules ]; then
  npm ci
fi

rm -rf .next.cu
if [ -d .next ]; then cp -a .next .next.cu; fi
if ! npm run build; then
  rm -rf .next
  if [ -d .next.cu ]; then mv .next.cu .next; fi
  echo "Dựng bản mới không được, đã giữ lại bản cũ. Xem dòng lỗi ở trên." >&2
  exit 1
fi
rm -rf .next.cu
sudo systemctl restart tra-moc-tam
sleep 3
curl -fsS -o /dev/null http://127.0.0.1:3000/ && echo "Đã cập nhật xong, web đang chạy."

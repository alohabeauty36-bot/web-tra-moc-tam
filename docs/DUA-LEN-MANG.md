# Đưa web lên mạng

Chọn một trong ba cách. Cách nào cũng làm phần **Chuẩn bị** trước và phần **Kiểm tra** sau cùng.

| Cách                                                          | Hợp khi                                   |
| ------------------------------------------------------------- | ----------------------------------------- |
| [A. Hosting có Node.js (cPanel)](#a-hosting-có-nodejs-cpanel) | Đã mua hosting có mục "Setup Node.js App" |
| [B. VPS Ubuntu](#b-vps-ubuntu-2204-trở-lên)                   | Có máy chủ riêng, muốn toàn quyền         |
| [C. Vercel](#c-vercel)                                        | Không muốn tự lo máy chủ                  |

## Chuẩn bị

1. **Máy chủ App Shoppe** (repo `api_products`) phải đang chạy bản có API cho website (`/v1/store/web`), và chạy qua `https`.
2. Trong trang quản trị: **Bán lẻ, Cài đặt cửa hàng, Website bán hàng**, dán địa chỉ web, ví dụ `https://tenmien.vn`. Không có dấu `/` ở cuối. Thiếu bước này thì khách không đặt hàng được, vì máy chủ chỉ nhận web đã khai.
3. Đăng nhập Google (làm sau cũng được, chưa có thì khách vẫn mua không cần tài khoản):
   - Vào [Google Cloud Console](https://console.cloud.google.com/apis/credentials), tạo **OAuth client ID**, loại **Web application**.
   - Mục **Authorized JavaScript origins** điền địa chỉ web. Không cần điền Redirect URI.
   - Chép **Client ID** dán vào trang quản trị, cùng chỗ ở bước 2. Không cần Client secret, không gửi secret cho ai.
4. Chép `.env.example` thành `.env.production`, sửa theo chú thích trong file. Hai dòng bắt buộc là `NEXT_PUBLIC_SITE_URL` và `NEXT_PUBLIC_API_URL`.

Các dòng `NEXT_PUBLIC_` được ghi vào mã lúc dựng. **Đổi dòng nào cũng phải chạy lại `npm run build` rồi bật lại web.**

Cần Node.js từ 20.9, nên dùng bản LTS mới nhất. Dựng web cần khoảng 1 đến 2 GB bộ nhớ.

## A. Hosting có Node.js (cPanel)

1. Tải toàn bộ mã lên một thư mục ngoài `public_html`, ví dụ `web-tra-moc-tam`. Không tải `node_modules` và `.env.local` (cài đặt chạy thử trên máy, sẽ đè lên cài đặt thật).
2. Tải file `.env.production` vào cùng thư mục.
3. Mở **Setup Node.js App**, bấm **Create Application**:
   - Node.js version: 22 trở lên nếu có, thấp nhất là 20.9.
   - Application mode: **Production**.
   - Application root: `web-tra-moc-tam`.
   - Application URL: tên miền của web.
   - Application startup file: `server.js`.
4. Bấm **Stop App**. Chép dòng lệnh `source ...` ở đầu trang, dán vào **Terminal** của cPanel rồi chạy tiếp:
   ```
   npm ci --include=dev
   npm run build
   ```
5. Quay lại bấm **Start App**.
6. Bật SSL cho tên miền (mục **SSL/TLS Status**, Run AutoSSL) và bật **Force HTTPS Redirect** ở mục Domains.

**Lệnh build bị tắt giữa chừng** ("Killed", "out of memory") là hosting ít bộ nhớ. Khi đó để GitHub dựng giúp:

1. Trong kho GitHub, mở **Settings, Secrets and variables, Actions**, tab **Variables**, thêm `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL` và các dòng khác bạn đã điền trong `.env.production`.
2. Mở tab **Actions**, chọn **Website**, bấm **Run workflow**. Khoảng vài phút sau, mở lượt chạy đó và tải file `web-dung-san`.
3. Giải nén lên thư mục web trên hosting, chạy `npm ci --omit=dev`, rồi bấm **Restart**. Không cần chạy `npm run build`.

Hosting khác không phải cPanel: lệnh cài `npm ci`, lệnh dựng `npm run build`, lệnh chạy `npm start`. Web nghe ở `0.0.0.0` và cổng trong biến `PORT`, không có thì 3000.

**Cập nhật**: tải mã mới đè lên, chạy lại `npm ci --include=dev`, `npm run build`, bấm **Restart**.

## B. VPS Ubuntu 22.04 trở lên

Trỏ tên miền về VPS trước: bản ghi **A** cho `tenmien.vn` và `www`, giá trị là địa chỉ IP của VPS.

1. Cài Node.js LTS, Nginx, Certbot:
   ```
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt install -y nodejs nginx git certbot python3-certbot-nginx
   node -v
   ```
2. Mở tường lửa, chỉ cho SSH và web:
   ```
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   ```
3. Tạo tài khoản riêng cho web và lấy mã. Kho để riêng tư thì cần tạo deploy key trên GitHub, hoặc tải file zip lên thay cho `git clone`.
   ```
   sudo adduser --system --group --shell /bin/bash --home /srv/web web
   sudo mkdir -p /srv/web-tra-moc-tam && sudo chown web:web /srv/web-tra-moc-tam
   sudo -iu web
   git clone <địa chỉ kho> /srv/web-tra-moc-tam
   cd /srv/web-tra-moc-tam
   cp .env.example .env.production
   nano .env.production
   npm ci
   npm run build
   exit
   ```
4. Cho web tự chạy, kể cả khi VPS khởi động lại:
   ```
   sudo cp /srv/web-tra-moc-tam/deploy/tra-moc-tam.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now tra-moc-tam
   curl -I http://127.0.0.1:3000
   ```
   Dòng đầu phải là `HTTP/1.1 200 OK`. Quen dùng PM2 thì thay cả bước này bằng `pm2 start npm --name tra-moc-tam -- start`, `pm2 save`, `pm2 startup`.
5. Nối Nginx với web, thay `tenmien.vn` bằng tên miền thật:
   ```
   sudo cp /srv/web-tra-moc-tam/deploy/nginx.conf /etc/nginx/sites-available/tra-moc-tam
   sudo sed -i 's/tenmien.vn/TEN-MIEN-CUA-BAN/g' /etc/nginx/sites-available/tra-moc-tam
   sudo ln -s /etc/nginx/sites-available/tra-moc-tam /etc/nginx/sites-enabled/
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo nginx -t && sudo systemctl reload nginx
   ```
6. Bật HTTPS, chọn chuyển http sang https khi được hỏi. Certbot tự gia hạn.
   ```
   sudo certbot --nginx -d tenmien.vn -d www.tenmien.vn --redirect
   sudo certbot renew --dry-run
   ```

**Cập nhật**: cho tài khoản `web` quyền bật lại đúng dịch vụ này (làm một lần):

```
echo 'web ALL=(root) NOPASSWD: /usr/bin/systemctl restart tra-moc-tam' | sudo tee /etc/sudoers.d/tra-moc-tam
sudo chmod 440 /etc/sudoers.d/tra-moc-tam
```

Từ đó mỗi lần có bản mới: `sudo -iu web bash /srv/web-tra-moc-tam/deploy/cap-nhat.sh`. Dựng hỏng thì script giữ lại bản cũ.

Việc hay dùng:

| Muốn                    | Lệnh                                          |
| ----------------------- | --------------------------------------------- |
| Bật lại web             | `sudo systemctl restart tra-moc-tam`          |
| Xem web đang chạy không | `systemctl status tra-moc-tam`                |
| Xem lỗi gần đây         | `journalctl -u tra-moc-tam -n 100 --no-pager` |
| Xem lỗi Nginx           | `sudo tail -50 /var/log/nginx/error.log`      |

## C. Vercel

1. Ở vercel.com chọn **Add New, Project**, chọn kho này. Vercel tự nhận ra Next.js, không đổi gì ở phần build.
2. Mục **Environment Variables**, điền các dòng như trong `.env.example`, cho cả Production và Preview.
3. Bấm **Deploy**, rồi vào **Settings, Domains** thêm tên miền và làm theo hướng dẫn DNS hiện ở đó.
4. Điền tên miền thật vào `NEXT_PUBLIC_SITE_URL` rồi **Redeploy**.

Web không ghi file nào lên máy chủ nên chạy được trên Vercel. Gói miễn phí của Vercel không dành cho web bán hàng, xem điều khoản của họ trước khi dùng. Địa chỉ `.vercel.app` chưa khai ở trang quản trị nên không đặt hàng được; đúng ý, vì đó là bản xem thử.

## Kiểm tra

Mở web thật và thử lần lượt:

- `http://tenmien.vn` và `https://www.tenmien.vn` đều tự về đúng một địa chỉ `https`.
- Trang chủ, một danh mục, một sản phẩm, một bài viết hiện đủ ảnh.
- Gõ một địa chỉ không có thật, ví dụ `/abc`, thấy trang báo không tìm thấy.
- Đặt thử một đơn, xem đơn có nhãn **Web** trong trang quản trị, rồi hủy đơn đó.
- Đăng nhập Google nếu đã bật.
- `/robots.txt` có dòng `Allow: /` và `/sitemap.xml` có địa chỉ tên miền thật.

Rồi báo cho Google: vào [Google Search Console](https://search.google.com/search-console), thêm tên miền, mục **Sitemaps** gửi `https://tenmien.vn/sitemap.xml`. Google tự quyết định lúc nào đưa web vào kết quả tìm kiếm và ở vị trí nào.

**Bản chạy thử** ở tên miền khác thì đặt `NEXT_PUBLIC_NOINDEX=1` để Google không lưu. Địa chỉ `localhost`, `.vercel.app`, hoặc bắt đầu bằng `dev.`, `staging.`, `test.`, `thu.` được chặn sẵn.

## Gặp lỗi

| Thấy                                                      | Nguyên nhân và cách sửa                                                                                                           |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `Thiếu hoặc sai cài đặt trong file .env` khi build        | Chưa có `.env.production`, hoặc địa chỉ thiếu `https://`. Câu lỗi ghi rõ dòng nào                                                 |
| Trang hiện "Cửa hàng đang tạm nghỉ"                       | Chưa bật cửa hàng ở trang quản trị, Bán lẻ                                                                                        |
| Xem được hàng nhưng đặt hàng báo "Không nối được máy chủ" | Địa chỉ web ở trang quản trị khác `NEXT_PUBLIC_SITE_URL` (hay gặp: thừa `www`, `http` thay vì `https`)                            |
| Nút Google không hiện, hoặc báo "origin is not allowed"   | Chưa điền đúng địa chỉ web ở Authorized JavaScript origins. Sửa xong chờ vài phút                                                 |
| 502 Bad Gateway                                           | Web chưa chạy. Xem `journalctl -u tra-moc-tam -n 100`, hay gặp là chưa `npm run build`                                            |
| Sửa giá ở trang quản trị mà web chưa đổi                  | Web làm mới sau khoảng một phút. Giá lúc đặt hàng luôn là giá mới nhất                                                            |
| Ảnh vỡ                                                    | Ảnh Google Drive chưa chia sẻ "Bất kỳ ai có đường liên kết". Ảnh ở máy chủ khác thì thêm tên máy chủ vào `IMAGE_HOSTS`, build lại |
| `EADDRINUSE`                                              | Cổng 3000 đang có chương trình khác dùng. Tắt chương trình đó hoặc đổi cổng ở cả file dịch vụ và `nginx.conf`                     |

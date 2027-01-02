# Đưa web lên mạng

Chọn một trong bốn cách. Cách nào cũng làm phần **Chuẩn bị** trước và phần **Kiểm tra** sau cùng.

| Cách                                                           | Hợp khi                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------- |
| [A. Hosting chỉ có PHP và HTML](#a-hosting-chỉ-có-php-và-html) | Hosting thường, không cài được Node.js. Web được xuất ra HTML |
| [B. Hosting có Node.js (cPanel)](#b-hosting-có-nodejs-cpanel)  | Hosting có mục "Setup Node.js App"                            |
| [C. VPS Ubuntu](#c-vps-ubuntu-2204-trở-lên)                    | Có máy chủ riêng, muốn toàn quyền                             |
| [D. Vercel](#d-vercel)                                         | Không muốn tự lo máy chủ                                      |

## Chuẩn bị

1. **Máy chủ App Shoppe** (repo `api_products`) phải đang chạy bản có API cho website (`/v1/store/web`), và chạy qua `https`.
2. Trong trang quản trị: **Website, Kết nối**, dán địa chỉ web, ví dụ `https://tenmien.vn`. Không có dấu `/` ở cuối. Thiếu bước này thì khách không đặt hàng được, vì máy chủ chỉ nhận web đã khai.
3. Đăng nhập Google (làm sau cũng được, chưa có thì khách vẫn mua không cần tài khoản):
   - Vào [Google Cloud Console](https://console.cloud.google.com/apis/credentials), tạo **OAuth client ID**, loại **Web application**.
   - Mục **Authorized JavaScript origins** điền địa chỉ web. Không cần điền Redirect URI.
   - Chép **Client ID** dán vào trang quản trị, cùng chỗ ở bước 2. Không cần Client secret, không gửi secret cho ai.
4. Cách B, C, D: chép `.env.example` thành `.env.production`, sửa theo chú thích trong file. Hai dòng bắt buộc là `NEXT_PUBLIC_SITE_URL` và `NEXT_PUBLIC_API_URL`.

Các dòng `NEXT_PUBLIC_` được ghi vào mã lúc dựng. **Đổi dòng nào cũng phải chạy lại `npm run build` rồi bật lại web.**

Cách B, C cần Node.js từ 20.9 trên máy chủ, nên dùng bản LTS mới nhất. Dựng web cần khoảng 1 đến 2 GB bộ nhớ.

## A. Hosting chỉ có PHP và HTML

Web được xuất sẵn thành các trang HTML rồi chép vào `public_html`. Google đọc được đủ nội dung. Giá và tồn kho trong trang được trình duyệt của khách hỏi lại máy chủ API, nên luôn mới. **Sản phẩm, bài viết, banner mới thì phải xuất lại web mới có**, vì vậy nên để GitHub tự làm (cách A1).

### A1. Để GitHub tự xuất và đẩy lên, nửa giờ một lần

Làm một lần:

1. Trong trang quản lý hosting, mở mục **FTP Accounts**, lấy tên máy chủ, tài khoản, mật khẩu FTP. Nên tạo tài khoản FTP riêng chỉ vào được thư mục của web.
2. Trong kho GitHub, mở **Settings, Secrets and variables, Actions**.
3. Tab **Secrets**, thêm ba dòng. GitHub giữ kín, không ai xem lại được:
   - `FTP_HOST`: tên máy chủ FTP, đúng như hosting ghi.
   - `FTP_USER`: tài khoản FTP.
   - `FTP_PASSWORD`: mật khẩu FTP.
4. Tab **Variables**, thêm:
   - `NEXT_PUBLIC_SITE_URL`: địa chỉ web, ví dụ `https://tenmien.vn`.
   - `NEXT_PUBLIC_API_URL`: ví dụ `https://api.tenmien.vn/v1`.
   - `FTP_DIR`: thư mục của web tính từ chỗ tài khoản FTP mở ra, ví dụ `public_html`. Tài khoản FTP mở thẳng vào thư mục web thì điền `/`.
   - Thông tin người bán và các dòng khác trong `.env.example`, nếu có.
5. Mở tab **Actions**, chọn **Đưa web lên hosting**, bấm **Run workflow**. Vài phút sau có dấu xanh là xong.

Từ đó web tự cập nhật. Cần ngay thì bấm **Run workflow**. Mỗi lần chỉ gửi file đã đổi, không đụng tới file khác trên hosting. API hỏng hoặc cửa hàng đang tắt thì không đẩy gì, web đang chạy giữ nguyên.

Kho mã không có thay đổi nào trong 60 ngày thì GitHub tạm dừng lịch tự chạy và gửi email báo. Mở tab **Actions**, bấm **Enable workflow** để chạy tiếp.

### A2. Tự đóng gói trên máy Windows

1. Cài [Node.js](https://nodejs.org) bản LTS, bấm đúp `dong-goi.bat`. Lần đầu sẽ hỏi tên miền API và tên miền web.
2. Mở **File Manager** trên hosting, vào `public_html`, tải `web-html.zip` lên rồi giải nén tại đó, chọn ghi đè. Giải nén xong thì xóa file zip.

Có sản phẩm, bài viết mới hoặc đổi cài đặt thì làm lại hai bước này.

### Cần biết

- Đổi logo, tên, màu, ẩn hiện phần ở trang quản trị (menu **Website**) thì khách mở lại web là thấy, không cần xuất lại. Tiêu đề và mô tả trên Google, ảnh chia sẻ, biểu tượng thẻ trình duyệt thì đợi lần xuất kế tiếp.
- Ảnh từ Google Drive được thu nhỏ và chép vào web lúc xuất, nên trang mở nhanh hơn. Lần đầu lâu hơn vì phải tải hết ảnh. Ảnh sản phẩm vừa thêm thì tạm lấy từ Google Drive tới lần xuất sau. Xuất trên máy mình mà đổi ảnh nhưng web vẫn hiện ảnh cũ thì xóa thư mục `.anh-da-lam` rồi chạy lại `dong-goi.bat`.
- Đổi **Đường dẫn trên website** của sản phẩm, danh mục, bài viết ở trang quản trị thì phải xuất lại web, link mới mới mở được. Link cũ tự chuyển sang link mới, kể cả trên Google.
- `public_html` đang có web khác thì sao lưu trước. File `.htaccess` và `index.html` cũ sẽ bị ghi đè; cách A1 giữ bản cũ ở `.htaccess.cu`, `index.html.cu`.
- Máy chủ API (repo `api_products`) để ở thư mục và tên miền con riêng, không chép web đè lên.
- Bật SSL cho tên miền trong trang quản lý hosting trước khi mở web.

## B. Hosting có Node.js (cPanel)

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

## C. VPS Ubuntu 22.04 trở lên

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

## D. Vercel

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

| Thấy                                                      | Nguyên nhân và cách sửa                                                                                                                             |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Thiếu hoặc sai cài đặt trong file .env` khi build        | Chưa có `.env.production`, hoặc địa chỉ thiếu `https://`. Câu lỗi ghi rõ dòng nào                                                                   |
| Trang hiện "Cửa hàng đang tạm nghỉ"                       | Chưa bật cửa hàng ở trang quản trị, Bán lẻ                                                                                                          |
| Xem được hàng nhưng đặt hàng báo "Không nối được máy chủ" | Địa chỉ web ở trang quản trị khác `NEXT_PUBLIC_SITE_URL` (hay gặp: thừa `www`, `http` thay vì `https`)                                              |
| Nút Google không hiện, hoặc báo "origin is not allowed"   | Chưa điền đúng địa chỉ web ở Authorized JavaScript origins. Sửa xong chờ vài phút                                                                   |
| Chạy "Đưa web lên hosting" bị dấu đỏ                      | Mở lượt chạy đó, dòng cuối ghi rõ lý do. Web đang chạy không bị ảnh hưởng                                                                           |
| Hosting không có Node.js, sản phẩm mới chưa có trang      | Chờ lượt tự chạy sau, hoặc bấm **Run workflow** ngay                                                                                                |
| 502 Bad Gateway                                           | Web chưa chạy. Xem `journalctl -u tra-moc-tam -n 100`, hay gặp là chưa `npm run build`                                                              |
| Sửa giá ở trang quản trị mà web chưa đổi                  | Web chạy Node.js làm mới sau khoảng một phút. Web HTML hỏi giá mới khi khách mở trang, tải lại trang là thấy. Giá lúc đặt hàng luôn là giá mới nhất |
| Ảnh vỡ                                                    | Ảnh Google Drive chưa chia sẻ "Bất kỳ ai có đường liên kết". Ảnh ở máy chủ khác thì thêm tên máy chủ vào `IMAGE_HOSTS`, build lại                   |
| `EADDRINUSE`                                              | Cổng 3000 đang có chương trình khác dùng. Tắt chương trình đó hoặc đổi cổng ở cả file dịch vụ và `nginx.conf`                                       |

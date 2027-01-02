# Website Trà Mộc Tâm

Web bán hàng của Trà Mộc Tâm, viết bằng Next.js. Sản phẩm, đơn hàng, khách, điểm, mã giảm giá, tin tức đều lấy từ máy chủ App Shoppe (repo `api_products`) và sửa ở trang quản trị. Web không có database riêng.

## Chạy trên máy

**Máy Windows:** cài [Node.js](https://nodejs.org) bản LTS, tải mã về, giải nén, rồi bấm đúp:

- `chay-thu.bat`: chạy web. Lần đầu sẽ hỏi tên miền API, tự cài thư viện, rồi mở http://localhost:3000. Đóng cửa sổ đen là tắt web.
- `cai-dat.bat`: mở file cài đặt (`.env.local`) để sửa tên miền API, thông tin người bán, link Zalo. Lưu xong thì tắt web và chạy lại.
- `dong-goi.bat`: xuất web ra HTML (`web-html.zip`) để tải lên hosting chỉ có PHP và HTML.

Muốn đặt hàng thử: ở trang quản trị, **Website, Kết nối**, điền `http://localhost:3000`. Khi web lên mạng thì đổi thành tên miền thật. Đơn đặt thử là đơn thật trên máy chủ API, thử xong thì hủy.

**Gõ lệnh** (mọi máy):

Cần Node.js 20.9 trở lên.

```
npm ci
cp .env.example .env.local     # sửa hai dòng bắt buộc
npm run dev                    # mở http://localhost:3000
```

| Lệnh                                | Việc                                          |
| ----------------------------------- | --------------------------------------------- |
| `npm run build` rồi `npm start`     | Bản chạy thật                                 |
| `npm run build:html`                | Xuất ra HTML ở thư mục `web-html`             |
| `npm test`                          | Kiểm thử cách tính tiền, lọc, địa chỉ, ô nhập |
| `npm run typecheck`, `npm run lint` | Kiểm tra mã                                   |
| `npm run format`                    | Xếp lại mã cho thẳng hàng                     |

Đưa lên hosting thường, hosting Node.js, VPS hoặc Vercel: [docs/DUA-LEN-MANG.md](docs/DUA-LEN-MANG.md).

## Các trang

Mọi trang một cấp, đuôi `.html`. Đường dẫn sản phẩm, danh mục, bài viết đổi ở trang quản trị, ô **Đường dẫn trên website**.

| Địa chỉ                                                                                                                                                                                              | Trang                                                               | Google |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------ |
| `/`                                                                                                                                                                                                  | Trang chủ                                                           | Có     |
| `/san-pham.html`, `/giam-gia.html`, `/tra.html`                                                                                                                                                      | Danh sách, danh mục; có lọc, sắp xếp, trang 2 ở `/tra-trang-2.html` | Có     |
| `/tra-dinh-lang.html`                                                                                                                                                                                | Chi tiết sản phẩm                                                   | Có     |
| `/tin-tuc.html`, `/co-cay.html`, `/cay-sen.html`                                                                                                                                                     | Tin tức, mục tin, bài viết                                          | Có     |
| `/chinh-sach-doi-tra.html`...                                                                                                                                                                        | Năm trang chính sách                                                | Có     |
| `/tim-kiem.html`                                                                                                                                                                                     | Tìm kiếm                                                            | Không  |
| `/gio-hang.html`                                                                                                                                                                                     | Giỏ hàng và đặt hàng, không cần tài khoản                           | Không  |
| `/don-hang.html`, `/xem-don-hang.html?ma=…`                                                                                                                                                          | Tra đơn, xem đơn, chuyển khoản, hủy đơn                             | Không  |
| `/dang-nhap.html`, `/tai-khoan.html`, `/diem-va-qua.html`, `/ma-giam-gia.html`, `/vong-quay.html`, `/yeu-thich.html`, `/danh-gia-cua-toi.html`, `/dia-chi-nhan-hang.html`, `/gioi-thieu-ban-be.html` | Đăng nhập Google và tài khoản                                       | Không  |

## Chỗ cần biết

- **Nội dung công khai** do máy chủ web dựng sẵn thành HTML và làm mới mỗi phút (`src/lib/api/server.ts`). Máy chủ App Shoppe tạm hỏng thì web vẫn giữ bản cũ.
- **Web chạy được hai kiểu** từ cùng một bộ mã: bằng Node.js, hoặc xuất ra HTML cho hosting thường (`WEB_TINH=1`). Kiểu HTML thì trình duyệt hỏi lại giá và tồn kho (`src/hooks/useLive.ts`), GitHub xuất lại và đẩy lên hosting nửa giờ một lần (`.github/workflows/dua-len-hosting.yml`).
- **Mô tả riêng và câu hỏi thường gặp** của sản phẩm viết ở trang quản trị, mở sản phẩm, tab Bán lẻ, phần Nội dung website và Câu hỏi thường gặp. Chưa viết thì web dùng mô tả chung với Shopee. Đổi xong thì xuất lại web.
- **Tiêu đề Google, mô tả và đoạn giới thiệu của danh mục** viết ở trang quản trị, Bán lẻ, tab Danh mục, mở danh mục, phần Nội dung website. Bỏ trống thì web tự ghi. Đổi xong thì xuất lại web.
- **Giao diện** (tên, logo, màu, liên hệ, phần nào hiện, thứ tự trang chủ) đổi ở trang quản trị, menu **Website**. Mở lại web là thấy. Riêng tiêu đề, mô tả trên Google, ảnh chia sẻ và biểu tượng đổi ở lần xuất web kế tiếp.
- **Ảnh Google Drive** ở kiểu HTML được chép vào `/anh/` theo từng cỡ (`deploy/anh.mjs`). Ảnh đưa cho Google, Facebook, Zalo cũng dùng bản chép này (`src/lib/seo/image.ts`), vì Google Drive chặn máy tìm kiếm.
- **Đơn hàng, tài khoản** do trình duyệt của khách hỏi thẳng máy chủ App Shoppe (`src/lib/api/client.ts`), máy chủ web không thấy thông tin khách.
- **Giỏ hàng, yêu thích, địa chỉ, phiên đăng nhập** nằm trong bộ nhớ trình duyệt của khách (`src/lib/store/`).
- **Chính sách**: `src/config/policies.ts`, cùng nội dung với Mini App. Đổi cách bán thì sửa cả hai.
- **Danh sách tỉnh thành, xã phường**: `src/config/dia-gioi.json`, chép từ repo `zalo-app-mini`.
- **Đăng nhập Google** dùng nút do Google vẽ. Client ID điền ở trang quản trị, không điền trong mã.
- **Vòng quay** (`/tai-khoan/vong-quay`) chỉ hiện khi bật ở trang quản trị. Kết quả do máy chủ App Shoppe rút, web chỉ vẽ vòng quay dừng đúng ô.
- **GitHub tự kiểm tra** mỗi pull request và mỗi lần đổi nhánh `main` (`.github/workflows/web.yml`). Khai địa chỉ web và API ở Variables thì có thêm bản dựng sẵn để tải về.
- Font Lexend, giấy phép ở `src/fonts/OFL.txt`.

## Cấu trúc mã

```
src/app/          các trang, sitemap, robots
src/components/   layout, navigation, sections, cards, product, order, account, forms, seo, ui
src/hooks/        tải dữ liệu, giỏ hàng, đặt hàng
src/lib/          api, store (giỏ, phiên, tính tiền), seo, utils, validations
src/config/       thông tin web, chính sách, địa giới
tests/            kiểm thử
deploy/           chạy thử, xuất HTML, đẩy lên hosting, .htaccess, Nginx, dịch vụ systemd
server.js         file khởi động cho hosting cPanel
```

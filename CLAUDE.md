# Website Trà Mộc Tâm - ghi chú cho người sửa code

Next.js (App Router, TypeScript strict, Tailwind 4) gọi API `/v1/store` của repo `api_products`. README.md mô tả trang và cấu trúc.

- Giao diện, chú thích, commit, tài liệu: tiếng Việt, câu ngắn, dễ hiểu. Câu báo lỗi phải nói được cách xử lý.
- Không thêm database, không thêm thư viện khi viết được vài dòng.
- API theo `docs/WEBSITE.md` và `docs/ZALO_MINI_APP.md` bên `api_products`. Kiểu dữ liệu ở `src/types/store.ts`, đổi API thì sửa cả hai.
- Trang Google đọc được: dữ liệu lấy ở máy chủ (`lib/api/server.ts`, chỉ dùng trong Server Component), đặt `metadata` bằng `pageMeta`, thêm vào `sitemap.ts`, đúng một thẻ `h1`, JSON-LD chỉ ghi điều đang hiện trên trang. Trang riêng của khách: `index: false`.
- Web phải xuất được ra HTML (`npm run build:html`) cho hosting không có Node.js: không dùng `searchParams`, `cookies`, Server Action, API route ở trang. Mọi trang một cấp, đuôi `.html`: trang có sẵn khai ở `PAGES` (`lib/utils/urls.ts`) và thư mục cùng tên trong `src/app`, thêm trang thì thêm cả vào `StoreSlug::PAGES` bên `api_products` để không ai đặt trùng; sản phẩm, danh mục, bài viết, chính sách, trang 2 trở đi do `src/app/[slug]` vẽ, danh sách xuất ở `lib/store/params.ts`. Luôn lấy địa chỉ từ hàm trong `urls.ts`, không viết cứng. Chuyển hướng địa chỉ nhiều cấp cũ: `config/redirects.ts`. Dòng bảo mật ở `config/headers.ts` dùng cho cả hai kiểu; cấu hình hosting ở `deploy/htaccess.mau`.
- Dữ liệu của khách chỉ gọi từ trình duyệt (`lib/api/client.ts`). Không đưa token, số điện thoại lên địa chỉ trang, không ghi ra console.
- Tên thương hiệu, logo, màu, liên hệ, phần ẩn hiện: chủ đặt ở trang quản trị, trường `web` của `GET /store` (`StoreSite.php` bên `api_products`). Ở máy chủ đọc bằng `getSite()`, ở component bằng `useSite()`, không viết cứng. Thêm mục mới thì sửa `types/site.ts`, `lib/store/site.ts` và `StoreSite.php`. Web tĩnh hỏi lại cài đặt mỗi lần mở trang (`SiteProvider`), nên phần đang ẩn vẫn phải có dữ liệu để bật lại.
- Không bịa số đánh giá, số đã bán, thông tin người bán. Không có dữ liệu thì ẩn phần đó.
- Tổng tiền trên web chỉ để xem trước (`lib/store/totals.ts`), máy chủ tính lại. Đổi cách tính ở `StoreOrder` thì sửa cả ở đây và Mini App.
- Ô nhận tin ưu đãi không bao giờ tích sẵn. Chính sách ở `config/policies.ts` phải khớp `policies.ts` bên `zalo-app-mini`.
- Tải nguồn ngoài mới (script, ảnh, khung) thì mở trong CSP ở `src/config/headers.ts`.
- Biến môi trường mới: khai ở `config/site.ts` và `.env.example`.
- Xong việc chạy: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

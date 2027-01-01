/** Dữ liệu có cấu trúc. Dấu < được đổi thành mã để chữ trong tên sản phẩm hay bài viết không thoát ra khỏi thẻ script được. */
export const JsonLd = ({ data }: { data: object }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
  />
);

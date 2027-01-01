"use client";

/** Hiện khi cả khung trang không vẽ được, ví dụ máy chủ App Shoppe ngừng chạy. Không dùng được CSS chung nên viết kiểu tại chỗ. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#e6f1ea",
          color: "#14201a",
          font: "16px/1.6 system-ui, sans-serif",
        }}
      >
        <title>Trang đang bảo trì | Trà Mộc Tâm</title>
        <main style={{ padding: 24, maxWidth: 420, textAlign: "center" }}>
          <h1>Trang đang bảo trì</h1>
          <p>Giỏ hàng của bạn vẫn còn. Đợi ít phút rồi bấm Tải lại.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 50,
              padding: "0 24px",
              border: 0,
              borderRadius: 12,
              background: "#08803f",
              color: "#fff",
              font: "600 16px system-ui",
              cursor: "pointer",
            }}
          >
            Tải lại
          </button>
        </main>
      </body>
    </html>
  );
}

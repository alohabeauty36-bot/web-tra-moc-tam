"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap py-10">
      <div className="card flex flex-col items-center gap-3 py-14 text-center">
        <h1 className="title">Trang đang gặp lỗi</h1>
        <p className="text-muted max-w-md">
          Giỏ hàng của bạn vẫn còn. Thử tải lại, nếu chưa được thì đợi ít phút rồi quay lại.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-main">
            Tải lại
          </button>
          <Link href="/" className="btn btn-line">
            Về trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}

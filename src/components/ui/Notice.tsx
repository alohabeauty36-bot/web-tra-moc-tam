import type { ReactNode } from "react";

/** Khung trống, lỗi hoặc lời nhắn ở giữa trang, kèm nút làm gì tiếp. */
export const Notice = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="card flex flex-col items-center gap-3 py-12 text-center md:py-16">
    <h2 className="card-title">{title}</h2>
    {children && <div className="text-muted max-w-md">{children}</div>}
    {action && <div className="mt-2 flex flex-wrap justify-center gap-3">{action}</div>}
  </div>
);
/** Câu báo lỗi trong biểu mẫu. */
export const Alert = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="bg-sale-soft text-sale-ink rounded-card px-4 py-3 font-medium">
    {children}
  </p>
);
export const Loading = ({ rows = 3 }: { rows?: number }) => (
  <div role="status" aria-label="Đang tải" className="flex flex-col gap-3">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="skeleton h-28" />
    ))}
  </div>
);

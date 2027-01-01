"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** Cửa sổ nổi dùng thẻ dialog của trình duyệt: tự giữ phím Tab bên trong, bấm Esc hoặc ra ngoài là đóng. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const box = ref.current;
    box?.showModal();
    return () => box?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="text-ink rounded-card m-auto w-[calc(100%-24px)] max-w-lg bg-white p-0 backdrop:bg-[rgb(6_30_18/0.6)]"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="border-line flex items-center justify-between gap-3 border-b py-2 pr-2 pl-5">
          <h2 className="card-title">{title}</h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="icon-btn hover:bg-photo">
            <X aria-hidden size={22} />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}

"use client";

import { useState } from "react";
import { useSite } from "@/components/layout/SiteProvider";
import { toast } from "@/components/ui/Toast";
import { linkZalo } from "@/lib/api/client";
import { messageOf } from "@/lib/api/error";
import { session } from "@/lib/store/session";

/** Gộp đơn và điểm đã có trong Zalo bằng mã lấy ở Mini App. */
export function LinkZalo({ onDone }: { onDone: () => void }) {
  const me = session.use();
  const { name } = useSite();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!me || me.linked) return null;
  const send = async () => {
    if (!code.trim()) return setError("Điền mã lấy ở Mini App.");
    setBusy(true);
    try {
      const next = await linkZalo(code.trim().toUpperCase());
      session.set((old) => ({ ...old, ...next }));
      toast("Đã nối tài khoản. Điểm và đơn cũ đã có ở đây.");
      onDone();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="card flex flex-wrap items-center gap-x-6 gap-y-4"
    >
      <div className="flex-[1_1_300px]">
        <h2 className="card-title">Đã từng mua trong Zalo?</h2>
        <p className="text-muted">
          Mở Mini App {name}, vào Tài khoản, bấm Nối với web để lấy mã. Nhập mã vào đây, điểm và đơn cũ sẽ gộp vào tài
          khoản này.
        </p>
      </div>
      <div className="flex-[1_1_280px]">
        <div className="flex flex-wrap gap-2.5">
          <input
            type="text"
            aria-label="Mã nối tài khoản"
            placeholder="Mã 8 ký tự"
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={20}
            value={code}
            aria-invalid={error ? true : undefined}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
            className="field w-auto flex-[1_1_130px]"
          />
          <button type="submit" disabled={busy} className="btn btn-main px-[18px]">
            {busy ? "Đang nối…" : "Nối tài khoản"}
          </button>
        </div>
        <p role="status" className="text-sale-ink mt-1.5 text-sm font-medium empty:hidden">
          {error}
        </p>
      </div>
    </form>
  );
}

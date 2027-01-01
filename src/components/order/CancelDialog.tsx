"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Alert } from "@/components/ui/Notice";
import { messageOf } from "@/lib/api/error";
import { REASONS } from "@/lib/store/order";
import type { CancelReason, Order } from "@/types/store";

type Props = {
  paid: boolean;
  cancel: (reason: CancelReason) => Promise<Order>;
  onDone: (order: Order) => void;
  onClose: () => void;
};

export function CancelDialog({ paid, cancel, onDone, onClose }: Props) {
  const [reason, setReason] = useState<CancelReason>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!reason) return setError("Chọn một lý do để cửa hàng biết.");
    setBusy(true);
    try {
      onDone(await cancel(reason));
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <Dialog title="Hủy đơn này?" onClose={onClose}>
      <fieldset>
        <legend className="text-muted mb-2">
          {paid ? "Cửa hàng sẽ liên hệ để hoàn tiền. Cho cửa hàng biết lý do:" : "Cho cửa hàng biết lý do:"}
        </legend>
        {REASONS.map(([id, name]) => (
          <label key={id} className="flex min-h-12 cursor-pointer items-center gap-3">
            <input
              type="radio"
              name="ly-do"
              checked={reason === id}
              onChange={() => {
                setReason(id);
                setError("");
              }}
              className="accent-green size-5"
            />
            {name}
          </label>
        ))}
      </fieldset>
      {error && <Alert>{error}</Alert>}
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={onClose} className="btn btn-line flex-1 px-2">
          Giữ đơn
        </button>
        <button type="button" disabled={busy} onClick={send} className="btn btn-sale flex-1 px-2">
          {busy ? "Đang hủy…" : "Hủy đơn"}
        </button>
      </div>
    </Dialog>
  );
}

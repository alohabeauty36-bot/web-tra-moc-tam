"use client";

import { Copy } from "lucide-react";
import { useMemo } from "react";
import { renderSVG } from "uqr";
import { toast } from "@/components/ui/Toast";
import { money } from "@/lib/utils/format";
import type { Order } from "@/types/store";

/** Mã VietQR và thông tin chuyển khoản. Chuỗi QR do máy chủ tạo, ở đây chỉ vẽ thành hình. */
export function BankTransfer({ order, bank }: { order: Order; bank: NonNullable<Order["bank"]> }) {
  const qr = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(bank.qr, { border: 2 }))}`,
    [bank.qr],
  );
  const copy = async (name: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`Đã chép ${name}`);
    } catch {
      toast("Chưa chép được. Bạn giữ tay vào dòng chữ để chép nhé.", { bad: true });
    }
  };
  const rows = [
    {
      name: "số tài khoản",
      label: `Số tài khoản, ${bank.bank}`,
      value: bank.account_no,
      shown: bank.account_no.replace(/(\d{4})(?=\d)/g, "$1 "),
    },
    { name: "số tiền", label: "Số tiền", value: String(order.total), shown: money(order.total) },
    { name: "nội dung", label: "Nội dung, ghi đúng mã này", value: bank.content, shown: bank.content },
  ];
  return (
    <section aria-labelledby="ck" className="card flex flex-col gap-4">
      <h2 id="ck" className="card-title">
        Quét mã để chuyển {money(order.total)}
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- hình vẽ tại chỗ, không có gì để tối ưu */}
        <img
          src={qr}
          alt="Mã VietQR để chuyển khoản"
          width={230}
          height={230}
          className="border-line rounded-card border"
        />
        <dl className="min-w-[230px] flex-1">
          <div className="flex min-h-12 items-center">
            <div>
              <dt className="text-muted text-[13px] leading-[18px]">Chủ tài khoản</dt>
              <dd className="font-semibold">{bank.account_name}</dd>
            </div>
          </div>
          {rows.map((r) => (
            <div key={r.name} className="border-line flex min-h-12 items-center justify-between gap-2.5 border-t">
              <div className="min-w-0">
                <dt className="text-muted text-[13px] leading-[18px]">{r.label}</dt>
                <dd className="font-semibold break-words">{r.shown}</dd>
              </div>
              <button
                type="button"
                aria-label={`Chép ${r.name}`}
                onClick={() => copy(r.name, r.value)}
                className="icon-btn text-green hover:bg-green-soft"
              >
                <Copy aria-hidden size={20} />
              </button>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-muted text-sm leading-[21px]">
        Cửa hàng nhận được tiền thì đơn chuyển sang Đã thanh toán. Trang này tự cập nhật.
      </p>
    </section>
  );
}

"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { useLoad } from "@/hooks/useLoad";
import { claimOrder, getGoogleClient, loginGoogle } from "@/lib/api/client";
import { ApiError, messageOf } from "@/lib/api/error";
import { forgetClaim, guestOrders, session } from "@/lib/store/session";

type GoogleId = {
  initialize: (options: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (box: HTMLElement, options: Record<string, string | number>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

/** Đưa các đơn vừa đặt không tài khoản trên máy này vào tài khoản. Trả số đơn đã đưa vào. */
async function claimAll() {
  let done = 0;
  for (const { code, claim } of guestOrders.get()) {
    if (!claim) continue;
    try {
      await claimOrder(code, claim);
      forgetClaim(code);
      done++;
    } catch (e) {
      if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 429) forgetClaim(code); // đơn không đưa vào được nữa
    }
  }
  return done;
}

/** Nút do Google vẽ: Google chỉ trả mã xác nhận cho nút của họ. */
export function GoogleButton({ next }: { next: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const client = useLoad("google", getGoogleClient);
  const [script, setScript] = useState<"" | "ok" | "loi">(() =>
    typeof window !== "undefined" && window.google ? "ok" : "",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = useCallback(
    async (credential: string) => {
      setBusy(true);
      setError("");
      try {
        session.set(await loginGoogle(credential));
        const claimed = await claimAll();
        if (claimed) toast(`Đã đưa ${claimed} đơn vào tài khoản của bạn`);
        router.replace(next);
      } catch (e) {
        setError(messageOf(e));
        setBusy(false);
      }
    },
    [next, router],
  );

  useEffect(() => {
    const id = window.google?.accounts.id;
    if (script !== "ok" || !client.data || !box.current || !id) return;
    id.initialize({ client_id: client.data, callback: (r) => finish(r.credential) });
    id.renderButton(box.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "center",
      locale: "vi",
      width: Math.min(400, box.current.clientWidth),
    });
  }, [script, client.data, finish]);

  const off = client.error || client.data === "";
  return (
    <div className="flex flex-col gap-3">
      {off || script === "loi" ? (
        <Alert>
          {client.error
            ? messageOf(client.error)
            : off
              ? "Đăng nhập Google đang tạm tắt. Bạn vẫn đặt hàng được, không cần tài khoản."
              : "Chưa tải được nút Google. Kiểm tra mạng hoặc tắt phần mềm chặn quảng cáo rồi tải lại trang."}
        </Alert>
      ) : (
        <div
          ref={box}
          aria-busy={busy}
          className={`flex min-h-11 justify-center overflow-hidden ${busy ? "pointer-events-none opacity-50" : ""}`}
        >
          <div className="skeleton h-11 w-full max-w-[400px]" />
        </div>
      )}
      {busy && <p role="status">Đang đăng nhập…</p>}
      {error && <Alert>{error}</Alert>}
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScript("ok")}
        onError={() => setScript("loi")}
      />
    </div>
  );
}

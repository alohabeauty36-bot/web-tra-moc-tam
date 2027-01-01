"use client";

import { useEffect } from "react";
import { inviter } from "@/lib/store/choices";

/** Khách mở link bạn bè gửi (?gt=MA) thì nhớ mã tới khi đặt đơn đầu tiên. Mã đúng hay không do máy chủ xét. */
export function InviteCatcher() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("gt") ?? "";
    if (/^[a-z0-9]{4,20}$/i.test(code)) inviter.set(code);
  }, []);
  return null;
}

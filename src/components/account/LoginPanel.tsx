"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { session } from "@/lib/store/session";
import { safePath } from "@/lib/utils/urls";
import { GoogleButton } from "./GoogleButton";

export function LoginPanel() {
  const router = useRouter();
  const next = safePath(useSearchParams().get("ve"), "/tai-khoan");
  // Đã đăng nhập sẵn mà mở trang này thì đi tiếp. Vừa đăng nhập xong thì GoogleButton tự chuyển trang.
  useEffect(() => {
    if (session.get()) router.replace(next);
  }, [next, router]);
  return (
    <>
      <GoogleButton next={next} />
      <p className="text-muted text-sm leading-[21px]">
        Chưa có tài khoản thì được tạo luôn, không cần đặt mật khẩu. Đăng nhập là bạn đồng ý với{" "}
        <Link href="/chinh-sach/bao-mat" className="link">
          Chính sách bảo mật
        </Link>
        .
      </p>
      <div className="border-line border-t pt-[18px]">
        <Link href={next.startsWith("/gio-hang") ? "/gio-hang" : "/san-pham"} className="btn btn-line w-full">
          Mua không cần đăng nhập
        </Link>
      </div>
    </>
  );
}

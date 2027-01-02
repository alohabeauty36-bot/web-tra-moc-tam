"use client";

import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { useSite } from "./SiteProvider";

/** Ảnh logo. Chưa đặt ở trang quản trị thì dùng logo có sẵn trong web. */
export function LogoImage({ className, eager }: { className: string; eager?: boolean }) {
  const { logo, name, show_name } = useSite();
  const alt = show_name ? "" : name;
  return logo ? (
    <span className={`relative block ${show_name ? className : "h-11 w-[150px] lg:h-12 lg:w-[190px]"}`}>
      <Photo src={logo} alt={alt} sizes="190px" className="object-contain object-left" eager={eager} />
    </span>
  ) : (
    <span className={`relative block ${className}`}>
      <Image src="/hinh/logo.webp" alt={alt} fill sizes="60px" loading="eager" className="object-contain" />
    </span>
  );
}

export function Logo() {
  const { name, show_name } = useSite();
  return (
    <Link
      href="/"
      className="flex flex-none items-center gap-2.5 text-xl leading-[1.1] font-extrabold text-white lg:text-[25px]"
    >
      <LogoImage className="h-[29px] w-9 lg:h-[38px] lg:w-12" eager />
      {show_name && name}
    </Link>
  );
}

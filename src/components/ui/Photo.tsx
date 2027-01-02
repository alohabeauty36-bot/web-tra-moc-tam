"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { STATIC } from "@/config/site";

const HOSTS = (process.env.NEXT_PUBLIC_IMAGE_HOSTS ?? "").split(",").filter((h) => !STATIC || h === "drive.google.com");
/** Máy chủ ảnh chưa khai ở IMAGE_HOSTS thì hiện thẳng ảnh gốc, không qua bước thu nhỏ. */
const canResize = (src: string) =>
  (!STATIC && src.startsWith("/")) || (URL.canParse(src) && HOSTS.includes(new URL(src).host));

type Props = { src: string; alt: string; sizes: string; className?: string; eager?: boolean };

/** Ảnh phủ kín khung cha (khung cha phải có position: relative và kích thước sẵn, nên trang không bị nhảy khi ảnh tải xong). */
export function Photo({ src, alt, sizes, className = "object-cover", eager }: Props) {
  const [broken, setBroken] = useState("");
  if (!src || broken === src) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="text-field absolute inset-0 flex items-center justify-center"
      >
        <ImageOff aria-hidden size={28} strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={!canResize(src)}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      onError={() => setBroken(src)}
    />
  );
}

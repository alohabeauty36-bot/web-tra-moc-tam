import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";

export const Logo = () => (
  <Link
    href="/"
    className="flex flex-none items-center gap-2.5 text-xl leading-[1.1] font-extrabold text-white lg:text-[25px]"
  >
    <Image src="/hinh/logo.webp" alt="" width={48} height={38} loading="eager" className="h-auto w-9 lg:w-12" />
    {SITE.name}
  </Link>
);

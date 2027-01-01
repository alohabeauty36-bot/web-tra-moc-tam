import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { policies } from "@/config/policies";
import { SITE, zaloUrl } from "@/config/site";

const row = "flex min-h-11 items-center hover:text-white hover:underline lg:min-h-[34px]";
const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h2 className="leading-8 font-semibold text-white">{title}</h2>
    <ul>{children}</ul>
  </div>
);
const Item = ({ href, children }: { href: string; children: ReactNode }) => (
  <li>
    {href.startsWith("/") ? (
      <Link href={href} className={row} prefetch={false}>
        {children}
      </Link>
    ) : (
      <a href={href} className={row} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}>
        {children}
      </a>
    )}
  </li>
);

export function Footer({ phone }: { phone: string }) {
  const { name, address, taxId, email } = SITE.seller;
  const zalo = zaloUrl(phone);
  return (
    <footer className="bg-forest text-forest-ink text-[15px] leading-6">
      <div className="wrap grid grid-cols-2 gap-6 py-9 max-md:px-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10 lg:pt-[60px] lg:pb-12">
        <div className="col-span-2 flex flex-col gap-3.5 lg:col-span-1">
          <Image src="/hinh/logo.webp" alt="" width={60} height={47} />
          <p className="text-[26px] leading-[34px] font-semibold text-white">{SITE.name}</p>
          {(name || address || taxId) && (
            <address className="not-italic">
              {name && <p>{name}</p>}
              {address && <p>{address}</p>}
              {taxId && <p>Mã số thuế: {taxId}</p>}
            </address>
          )}
        </div>
        <Column title="Mua hàng">
          <Item href="/don-hang">Tra cứu đơn hàng</Item>
          <Item href="/tai-khoan/diem">Điểm và quà tặng</Item>
          <Item href="/tai-khoan/ma-giam-gia">Mã giảm giá</Item>
          <Item href="/tin-tuc">Tin tức</Item>
        </Column>
        <Column title="Chính sách">
          {policies().map((p) => (
            <Item key={p.id} href={`/chinh-sach/${p.id}`}>
              {p.short}
            </Item>
          ))}
        </Column>
        {(phone || email || zalo) && (
          <Column title="Liên hệ">
            {phone && (
              <Item href={`tel:${phone.replace(/\s/g, "")}`}>
                {phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")}
              </Item>
            )}
            {email && <Item href={`mailto:${email}`}>{email}</Item>}
            {zalo && <Item href={zalo}>Nhắn Zalo</Item>}
          </Column>
        )}
      </div>
    </footer>
  );
}

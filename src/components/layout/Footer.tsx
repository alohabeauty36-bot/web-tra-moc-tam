"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { shows } from "@/lib/store/site";
import { LogoImage } from "./Logo";
import { useSite } from "./SiteProvider";
import { PAGES, policyPath } from "@/lib/utils/urls";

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

export function Footer({ policies }: { policies: { id: string; short: string }[] }) {
  const site = useSite();
  const { phone, email, zalo, hours, intro } = site;
  const seller = [
    site.seller_name,
    site.seller_address,
    site.seller_tax && `Mã số thuế: ${site.seller_tax}`,
    site.seller_license && `Giấy đăng ký kinh doanh: ${site.seller_license}`,
  ].filter(Boolean);
  const links = [
    { name: "Facebook", href: site.facebook },
    { name: "TikTok", href: site.tiktok },
    { name: "YouTube", href: site.youtube },
    { name: "Xem bản đồ", href: site.map_url },
  ].filter((l) => l.href);
  return (
    <footer className="bg-forest text-forest-ink text-[15px] leading-6">
      <div className="wrap grid grid-cols-2 gap-6 py-9 max-md:px-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10 lg:pt-[60px] lg:pb-12">
        <div className="col-span-2 flex flex-col gap-3.5 lg:col-span-1">
          <LogoImage className="h-[47px] w-[60px]" />
          {site.show_name && <p className="text-[26px] leading-[34px] font-semibold text-white">{site.name}</p>}
          {intro && <p className="max-w-[46ch] whitespace-pre-line">{intro}</p>}
          {seller.length > 0 && (
            <address className="not-italic">
              {seller.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </address>
          )}
          {site.bct_url && (
            <a href={site.bct_url} target="_blank" rel="noopener" className={row}>
              Đã thông báo Bộ Công Thương
            </a>
          )}
        </div>
        <Column title="Mua hàng">
          <Item href={PAGES.lookup}>Tra cứu đơn hàng</Item>
          {shows(site, "points") && <Item href={PAGES.points}>Điểm và quà tặng</Item>}
          {shows(site, "coupons") && <Item href={PAGES.coupons}>Mã giảm giá</Item>}
          {shows(site, "news") && <Item href={PAGES.news}>Tin tức</Item>}
        </Column>
        <Column title="Chính sách">
          {policies.map((p) => (
            <Item key={p.id} href={policyPath(p.id)}>
              {p.short}
            </Item>
          ))}
        </Column>
        {(phone || email || zalo || hours || links.length > 0) && (
          <Column title="Liên hệ">
            {phone && (
              <Item href={`tel:${phone.replace(/\s/g, "")}`}>
                {phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")}
              </Item>
            )}
            {email && <Item href={`mailto:${email}`}>{email}</Item>}
            {zalo && <Item href={zalo}>Nhắn Zalo</Item>}
            {links.map((l) => (
              <Item key={l.name} href={l.href}>
                {l.name}
              </Item>
            ))}
            {hours && <li className="py-1">Giờ làm việc: {hours}</li>}
          </Column>
        )}
      </div>
    </footer>
  );
}

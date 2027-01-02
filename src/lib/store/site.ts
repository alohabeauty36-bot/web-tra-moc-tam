import { SITE } from "@/config/site";
import { SECTIONS, type Part, type Section, type SectionKey, type Site, type WebConfig } from "@/types/site";
import type { Store } from "@/types/store";

/** Dùng khi trang quản trị bỏ trống ô đó, hoặc máy chủ là bản cũ. */
const START: WebConfig = {
  name: "Trà Mộc Tâm",
  logo: "",
  show_name: true,
  icon: "",
  share_image: "",
  tagline: "Trà, cà phê, bánh mứt và quà tặng",
  intro: "",
  color: "#08803f",
  accent: "#ffdf3d",
  home_title: "",
  home_description: "",
  notice_on: false,
  notice: "",
  notice_link: "",
  email: SITE.seller.email,
  hours: "",
  zalo_url: SITE.zaloUrl,
  facebook: "",
  tiktok: "",
  youtube: "",
  map_url: "",
  seller_name: SITE.seller.name,
  seller_address: SITE.seller.address,
  seller_tax: SITE.seller.taxId,
  seller_license: "",
  bct_url: "",
  benefits: [],
  sections: SECTIONS.map((key) => ({ key, on: true, title: "" })),
  hidden: [],
};

const filled = (o: object) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v !== null && !(Array.isArray(v) && !v.length)));

export function siteOf(store: Store | null): Site {
  const web: WebConfig = { ...START, ...filled({ name: store?.name, logo: store?.logo }), ...filled(store?.web ?? {}) };
  const name = web.name || START.name;
  const phone = store?.phone ?? "";
  const zalo = web.zalo_url || (phone ? `https://zalo.me/${phone.replace(/\D/g, "")}` : "");
  return {
    ...web,
    name,
    sections: web.sections.filter((s) => SECTIONS.includes(s.key)),
    phone,
    zalo: web.hidden.includes("zalo") ? "" : zalo,
    freeShipFrom: store?.free_ship_from ?? 0,
    pointSpend: store?.point_spend ?? 0,
  };
}

export const shows = (site: Site, part: Part) => !site.hidden.includes(part);
export const sectionOf = (site: Site, key: SectionKey): Section =>
  site.sections.find((s) => s.key === key) ?? { key, on: false, title: "" };
export const homeTitle = (site: Site) => site.home_title || `${site.name}: ${site.tagline}`;

/** Các sắc xanh của web đều pha từ màu chính. Chưa đổi màu thì giữ bảng màu gốc ở globals.css. */
export function siteColors({ color, accent }: Site) {
  const safe = (hex: string) => /^#[0-9a-f]{6}$/i.test(hex);
  const mix = (part: number, other: string) => `color-mix(in srgb, ${color} ${part}%, ${other})`;
  const vars = {
    ...(safe(color) &&
      color !== START.color && {
        green: color,
        "green-dark": mix(82, "black"),
        "green-ink": mix(75, "black"),
        "green-soft": mix(13, "white"),
        forest: mix(55, "black"),
        "forest-ink": mix(18, "white"),
        photo: mix(5, "white"),
        page: mix(9, "white"),
      }),
    ...(safe(accent) && accent !== START.accent && { yellow: accent }),
  };
  const lines = Object.entries(vars).map(([name, value]) => `--color-${name}:${value}`);
  return lines.length ? `:root{${lines.join(";")}}` : "";
}

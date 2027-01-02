import { CAM_KET } from "@/config/policies";
import { SITE } from "@/config/site";
import { clip } from "@/lib/utils/format";
import { publicImage } from "@/lib/seo/image";
import { articlePath, PAGES, policyPath, productPath } from "@/lib/utils/urls";
import { describe } from "@/lib/store/description";
import { shows } from "@/lib/store/site";
import type { Site } from "@/types/site";
import type { Article, Product, ProductDetail } from "@/types/store";

/** Dữ liệu có cấu trúc cho Google. Chỉ ghi điều khách cũng thấy trên trang; thiếu thông tin thì bỏ trường đó, không điền đại. */
const abs = (path: string) => (path.startsWith("http") ? path : SITE.url + path);
const drop = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && v !== null));
const ORG = `${SITE.url}/#cua-hang`;

export const organization = (site: Site) => {
  const links = [site.facebook, site.tiktok, site.youtube].filter(Boolean);
  return drop({
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": ORG,
    name: site.name,
    legalName: site.seller_name,
    url: SITE.url,
    logo: publicImage(site.logo) || abs("/hinh/logo-vuong.png"),
    image: publicImage(site.share_image) || abs("/hinh/chia-se.jpg"),
    telephone: site.phone,
    email: site.email,
    taxID: site.seller_tax,
    sameAs: links.length ? links : undefined,
    address: site.seller_address
      ? { "@type": "PostalAddress", streetAddress: site.seller_address, addressCountry: "VN" }
      : undefined,
    // Khớp mục "Khi nào được đổi trả" và "Ai trả phí" ở trang chính sách
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "VN",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: Number.parseInt(CAM_KET.doiY, 10),
      merchantReturnLink: abs(policyPath("doi-tra")),
      returnMethod: "https://schema.org/ReturnByMail",
      refundType: ["https://schema.org/FullRefund", "https://schema.org/ExchangeRefund"],
      returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      itemDefectReturnFees: "https://schema.org/FreeReturn",
    },
  });
};

export const website = (site: Site) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#web`,
  name: site.name,
  url: SITE.url,
  inLanguage: "vi",
  publisher: { "@id": ORG },
  potentialAction: {
    "@type": "SearchAction",
    target: `${abs(PAGES.search)}?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

export type Crumb = { name: string; path: string };
export const breadcrumbs = (crumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
});

const offer = (p: { price: number; in_stock: boolean; sale_until?: string | null; name?: string }, url: string) =>
  drop({
    "@type": "Offer",
    name: p.name,
    url,
    priceCurrency: "VND",
    price: p.price,
    priceValidUntil: p.sale_until?.slice(0, 10),
    availability: `https://schema.org/${p.in_stock ? "InStock" : "OutOfStock"}`,
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ORG },
  });

export const product = (p: ProductDetail, site: Site) => {
  const url = abs(productPath(p));
  return drop({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url,
    image: (p.images.length ? p.images : [p.image]).filter(Boolean).map((src) => publicImage(src)),
    description: clip(describe(p), 500),
    sku: p.id,
    category: p.product_line,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: p.variants?.length ? p.variants.map((v) => offer(v, url)) : offer({ ...p, name: undefined }, url),
    aggregateRating:
      p.rating?.total && shows(site, "reviews")
        ? { "@type": "AggregateRating", ratingValue: p.rating.average, reviewCount: p.rating.total }
        : undefined,
  });
};

export const itemList = (products: Product[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: products.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: abs(productPath(p)),
    name: p.name,
  })),
});

export const article = (a: Article, site: Site) =>
  drop({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.summary,
    image: a.image ? [publicImage(a.image)] : undefined,
    datePublished: a.published_at,
    dateModified: a.updated_at ?? a.published_at,
    articleSection: a.topic_name,
    inLanguage: "vi",
    mainEntityOfPage: abs(articlePath(a)),
    author: { "@id": ORG, "@type": "Organization", name: site.name, url: SITE.url },
    publisher: { "@id": ORG, "@type": "Organization", name: site.name },
  });

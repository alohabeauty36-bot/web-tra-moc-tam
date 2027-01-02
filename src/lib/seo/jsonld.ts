import { SITE } from "@/config/site";
import { clip } from "@/lib/utils/format";
import { articlePath, productPath, withSlash } from "@/lib/utils/urls";
import type { Article, Product, ProductDetail, Store } from "@/types/store";

/** Dữ liệu có cấu trúc cho Google. Chỉ ghi điều khách cũng thấy trên trang; thiếu thông tin thì bỏ trường đó, không điền đại. */
const abs = (path: string) => (path.startsWith("http") ? path : SITE.url + withSlash(path));
const drop = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && v !== null));
const ORG = `${SITE.url}/#cua-hang`;

export const organization = (store: Store | null) => {
  const { name, address, taxId, email } = SITE.seller;
  return drop({
    "@context": "https://schema.org",
    "@type": address ? "Store" : "Organization",
    "@id": ORG,
    name: SITE.name,
    legalName: name,
    url: SITE.url,
    logo: abs("/hinh/logo-vuong.png"),
    image: abs(SITE.shareImage.url),
    telephone: store?.phone,
    email,
    taxID: taxId,
    address: address ? { "@type": "PostalAddress", streetAddress: address, addressCountry: "VN" } : undefined,
  });
};

export const website = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#web`,
  name: SITE.name,
  url: SITE.url,
  inLanguage: "vi",
  publisher: { "@id": ORG },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE.url}/tim-kiem/?q={search_term_string}`,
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

export const product = (p: ProductDetail) => {
  const url = abs(productPath(p.id));
  return drop({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url,
    image: p.images,
    description: clip(p.description, 500),
    sku: p.id,
    category: p.product_line,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: p.variants?.length ? p.variants.map((v) => offer(v, url)) : offer({ ...p, name: undefined }, url),
    aggregateRating: p.rating?.total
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
    url: abs(productPath(p.id)),
    name: p.name,
  })),
});

export const article = (a: Article) =>
  drop({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.summary,
    image: a.image ? [a.image] : undefined,
    datePublished: a.published_at,
    dateModified: a.updated_at ?? a.published_at,
    articleSection: a.topic_name,
    inLanguage: "vi",
    mainEntityOfPage: abs(articlePath(a)),
    author: { "@id": ORG, "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@id": ORG, "@type": "Organization", name: SITE.name },
  });

import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticlePage, articleMeta } from "@/components/pages/ArticlePage";
import { PolicyPage, policyMeta } from "@/components/pages/PolicyPage";
import { ProductPage, productMeta } from "@/components/pages/ProductPage";
import { ListingPage } from "@/components/sections/ListingPage";
import { NewsList } from "@/components/sections/NewsList";
import { policies } from "@/config/policies";
import { getCatalog, getCategories, getMoved, getNews } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { categoryMeta } from "@/lib/store/category";
import { allSlugs } from "@/lib/store/params";
import {
  articlePath,
  categoryPath,
  PAGES,
  pagePath,
  policyPath,
  productPath,
  splitPage,
  topicPath,
} from "@/lib/utils/urls";
import type { ReactNode } from "react";

/** Mọi địa chỉ một cấp không có thư mục riêng: sản phẩm, danh mục, bài viết, mục tin, chính sách và các trang 2, 3... */
export const revalidate = 60;
export const generateStaticParams = allSlugs;
type Props = { params: Promise<{ slug: string }> };
type View = { meta: () => Promise<Metadata>; body: ReactNode };

async function find(params: Props["params"]): Promise<View> {
  const path = `/${(await params).slug}`;
  if (!/^\/[a-z0-9-]+\.html$/.test(path)) notFound();
  const { base, page } = splitPage(path);

  const [categories, catalog] = await Promise.all([getCategories(), getCatalog()]);
  const category = categories.find((c) => categoryPath(c) === base);
  if (category)
    return {
      meta: () => categoryMeta(category, page),
      body: (
        <ListingPage
          title={category.name}
          path={base}
          start={{ lines: [category.name] }}
          page={page}
          about={page === 1 ? category.web?.blocks : undefined}
        />
      ),
    };
  if (page > 1) {
    const more = `, trang ${page}`;
    if (base === PAGES.products)
      return {
        meta: () =>
          pageMeta({
            title: `Tất cả sản phẩm${more}`,
            description: ({ name: shop }) => `Các món đang bán ở ${shop}${more}.`,
            path,
          }),
        body: <ListingPage title="Tất cả sản phẩm" path={base} page={page} />,
      };
    if (base === PAGES.sale)
      return {
        meta: () =>
          pageMeta({
            title: `Đang giảm giá${more}`,
            description: ({ name: shop }) => `Các món đang giảm giá ở ${shop}${more}.`,
            path,
          }),
        body: <ListingPage title="Đang giảm giá" path={base} start={{ sale: true, sort: "giam-gia" }} page={page} />,
      };
  } else {
    const product = catalog.find((p) => productPath(p) === path);
    if (product) return { meta: () => productMeta(product.id), body: <ProductPage id={product.id} /> };
    const policy = policies().find((p) => policyPath(p.id) === path);
    if (policy) return { meta: () => policyMeta(policy.id), body: <PolicyPage id={policy.id} /> };
  }

  const news = await getNews();
  const topic = news.topics.find((t) => topicPath(t.name) === base)?.name;
  if (topic || base === PAGES.news) {
    const more = page > 1 ? `, trang ${page}` : "";
    return {
      meta: () =>
        pageMeta({
          title: `${topic ?? "Tin tức"}${more}`,
          description: ({ name: shop }) =>
            `Các bài viết ${topic ? `mục ${topic} ` : ""}của ${shop}${more}. Để tham khảo, không thay lời khuyên của bác sĩ.`,
          path: pagePath(base, page),
        }),
      body: <NewsList topic={topic} page={page} />,
    };
  }
  const article = page === 1 && news.items.find((a) => articlePath(a) === path);
  if (article) return { meta: () => articleMeta(article.id), body: <ArticlePage id={article.id} /> };

  // Đường dẫn cũ đã đổi ở trang quản trị
  const to = (await getMoved()).find((m) => `/${m.from}.html` === base)?.to;
  if (to) permanentRedirect(pagePath(`/${to}.html`, page));
  notFound();
}

export const generateMetadata = async ({ params }: Props) => (await find(params)).meta();
export default async function SlugPage({ params }: Props) {
  return (await find(params)).body;
}

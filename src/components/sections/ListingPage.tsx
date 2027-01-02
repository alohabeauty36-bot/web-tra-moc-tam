import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Blocks } from "@/components/ui/Blocks";
import { getCatalog, getSite } from "@/lib/api/server";
import { itemList } from "@/lib/seo/jsonld";
import { loadMenu } from "@/lib/store/menu";
import { filterProducts, PER_PAGE, type Filters } from "@/lib/store/filters";
import type { ArticleBlock } from "@/types/store";
import { Listing } from "./Listing";

type Props = { title: string; path: string; start?: Partial<Filters>; page?: number; about?: ArticleBlock[] };

/** Khung chung của trang danh mục, trang tất cả sản phẩm và trang giảm giá. */
export async function ListingPage({ title, path, start, page = 1, about }: Props) {
  const [catalog, menu, site] = await Promise.all([getCatalog(), loadMenu(), getSite()]);
  const list = filterProducts(catalog, {
    lines: [],
    prices: [],
    sale: false,
    stock: false,
    sort: "ban-chay",
    ...start,
  });
  const items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  if (page > 1 && !items.length) notFound();
  return (
    <main className="wrap flex flex-col gap-3.5 pt-4 pb-8 lg:gap-[22px] lg:pt-7 lg:pb-16">
      <Breadcrumbs crumbs={[{ name: title, path }]} hideOnPhone />
      <Listing
        title={title}
        products={catalog}
        categories={menu.categories.map((c) => c.name)}
        start={start}
        page={page}
        path={path}
      />
      {!!about?.length && (
        <section aria-labelledby="gioi-thieu" className="card flex flex-col gap-4">
          <h2 id="gioi-thieu" className="card-title">
            {title} ở {site.name}
          </h2>
          <div className="flex max-w-[75ch] flex-col gap-3">
            <Blocks blocks={about} title={title} heading="h3" />
          </div>
        </section>
      )}
      {items.length > 0 && <JsonLd data={itemList(items)} />}
    </main>
  );
}

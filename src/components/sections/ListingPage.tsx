import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCatalog } from "@/lib/api/server";
import { itemList } from "@/lib/seo/jsonld";
import { loadMenu } from "@/lib/store/menu";
import { filterProducts, PER_PAGE, type Filters } from "@/lib/store/filters";
import { Listing } from "./Listing";

type Props = { title: string; path: string; start?: Partial<Filters>; page?: number };

/** Khung chung của trang danh mục, trang tất cả sản phẩm và trang giảm giá. */
export async function ListingPage({ title, path, start, page = 1 }: Props) {
  const [catalog, menu] = await Promise.all([getCatalog(), loadMenu()]);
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
      {items.length > 0 && <JsonLd data={itemList(items)} />}
    </main>
  );
}

/** Số trang trong địa chỉ. Trang 1 có địa chỉ riêng không kèm số nên /trang/1 là không có. */
export const pageOf = (text: string) => {
  const page = /^[1-9]\d{0,3}$/.test(text) ? Number(text) : 0;
  if (page < 2) notFound();
  return page;
};

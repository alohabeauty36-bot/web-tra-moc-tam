import { ChevronDown, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/cards/ProductCard";
import { Show } from "@/components/layout/SiteProvider";
import { BuyBox } from "@/components/product/BuyBox";
import { Gallery } from "@/components/product/Gallery";
import { Reviews } from "@/components/product/Reviews";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Blocks } from "@/components/ui/Blocks";
import { Photo } from "@/components/ui/Photo";
import { getCatalog, getNews, getProduct, getReviews, getSite, getStore } from "@/lib/api/server";
import { product as productLd } from "@/lib/seo/jsonld";
import { pageMeta } from "@/lib/seo/metadata";
import { describe } from "@/lib/store/description";
import { loadMenu } from "@/lib/store/menu";
import { money } from "@/lib/utils/format";
import { articlePath, PAGES, productPath } from "@/lib/utils/urls";

const load = async (id: string) => (await getProduct(id)) ?? notFound();

export async function productMeta(id: string): Promise<Metadata> {
  const p = await load(id);
  return pageMeta({
    title: p.name,
    description: `${p.name}, giá ${money(p.price)}. ${describe(p)}`,
    path: productPath(p),
    image: p.image,
  });
}

const RELATED = 4;

export async function ProductPage({ id }: { id: string }) {
  const p = await load(id);
  const { web, ...basic } = p;
  const [store, site, menu, catalog, reviews, news] = await Promise.all([
    getStore(),
    getSite(),
    loadMenu(),
    getCatalog(),
    getReviews(p.id),
    p.plants?.length ? getNews().catch(() => null) : null,
  ]);
  const line = menu.categories.find((c) => c.name === p.product_line);
  const others = catalog.filter((o) => o.id !== p.id && o.in_stock);
  const related = [
    ...others.filter((o) => o.product_line === p.product_line),
    ...others.filter((o) => o.product_line !== p.product_line),
  ].slice(0, RELATED);
  const facts = [
    ["Thành phần", p.ingredients],
    ["Quy cách", p.pack_spec],
    ["Khối lượng", p.weight],
    ["Thương hiệu", p.brand],
    ["Xuất xứ", p.origin],
    ["Hạn sử dụng", p.shelf_life],
    ["Nhà sản xuất", p.maker_name],
    ["Nơi sản xuất", p.maker_address],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <main className="wrap flex flex-col gap-3.5 pb-8 lg:gap-7 lg:pt-7 lg:pb-16">
      <Breadcrumbs
        crumbs={[...(line ? [{ name: line.name, path: line.path }] : []), { name: p.name, path: productPath(p) }]}
        hideOnPhone
      />
      <div className="grid items-start gap-0 lg:grid-cols-2 lg:gap-12">
        <Gallery images={p.images.length ? p.images : [p.image]} name={p.name} />
        <BuyBox product={basic} freeShipFrom={store?.free_ship_from ?? 0} />
      </div>
      <div className={"grid items-start gap-3.5 lg:gap-6 lg:has-[>:nth-child(2)]:grid-cols-2"}>
        <section aria-labelledby="mo-ta" className="card flex min-w-0 flex-col gap-4">
          <h2 id="mo-ta" className="card-title">
            Mô tả sản phẩm
          </h2>
          {web?.blocks.length ? (
            <Blocks blocks={web.blocks} title={p.name} heading="h3" />
          ) : (
            <p className="break-words whitespace-pre-line">{p.description}</p>
          )}
          <dl>
            {facts.map(([name, value]) => (
              <div key={name} className="border-line flex gap-4 border-t py-[11px]">
                <dt className="text-muted w-[38%] flex-none">{name}</dt>
                <dd className="min-w-0 flex-1 break-words whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {reviews && reviews.summary.total > 0 && (
          <Show part="reviews">
            <Reviews productId={p.id} first={reviews} />
          </Show>
        )}
      </div>
      {!!web?.faqs.length && (
        <section aria-labelledby="hoi-dap" className="card flex flex-col">
          <h2 id="hoi-dap" className="card-title mb-2">
            Câu hỏi thường gặp
          </h2>
          {web.faqs.map((f, i) => (
            <details key={i} open={i === 0} className="group border-line border-t">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                <h3 className="min-w-0 break-words">{f.q}</h3>
                <ChevronDown aria-hidden size={20} className="flex-none group-open:rotate-180" />
              </summary>
              <p className="max-w-[75ch] pb-4 break-words whitespace-pre-line">{f.a}</p>
            </details>
          ))}
        </section>
      )}
      {!!p.plants?.length && (
        <section aria-labelledby="thao-moc" className="card flex flex-col gap-4">
          <h2 id="thao-moc" className="card-title">
            Thảo mộc trong sản phẩm
          </h2>
          <ul className="flex flex-col gap-4">
            {p.plants.map((plant) => {
              const article = news?.items.find((a) => a.id === plant.id) ?? { ...plant, title: plant.name };
              return (
                <li key={plant.id}>
                  <Link href={articlePath(article)} className="group flex items-center gap-3.5">
                    <span className="bg-photo rounded-card relative size-[84px] flex-none overflow-hidden">
                      <Photo src={plant.image} alt="" sizes="84px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="group-hover:text-green-ink block font-semibold">{article.title}</b>
                      <span className="text-muted text-sm">Bài đọc để tham khảo</span>
                    </span>
                    <ChevronRight aria-hidden size={22} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {related.length > 0 && (
        <Show part="related">
          <section aria-labelledby="goi-y" className="flex flex-col gap-3.5 lg:gap-5">
            <div className="flex items-center justify-between gap-4">
              <h2 id="goi-y" className="heading lg:text-[34px]">
                Có thể bạn thích
              </h2>
              <Link
                href={line?.path ?? PAGES.products}
                className="text-green-ink inline-flex min-h-11 items-center gap-1 font-semibold whitespace-nowrap hover:underline"
              >
                Xem hết <ChevronRight aria-hidden size={20} />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:gap-3.5">
              {related.map((o) => (
                <li key={o.id} className="grid">
                  <ProductCard product={o} sizes="(min-width: 1024px) 320px, (min-width: 768px) 25vw, 50vw" />
                </li>
              ))}
            </ul>
          </section>
        </Show>
      )}
      <JsonLd data={productLd(p, site)} />
    </main>
  );
}

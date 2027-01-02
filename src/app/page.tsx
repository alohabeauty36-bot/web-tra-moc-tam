import { Ticket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { ProductCard } from "@/components/cards/ProductCard";
import { Benefits } from "@/components/sections/Benefits";
import { Countdown } from "@/components/sections/Countdown";
import { SectionTitle } from "@/components/layout/SiteProvider";
import { CategoryGrid, HeroRow, HomeSections } from "@/components/sections/HomeSections";
import { Hero, heroLine, SideTiles } from "@/components/sections/Hero";
import { Notice } from "@/components/ui/Notice";
import { Photo } from "@/components/ui/Photo";
import { getBanners, getBestSellers, getCatalog, getNews, getSite, getStore } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { homeTitle } from "@/lib/store/site";
import { loadMenu } from "@/lib/store/menu";
import { percentOff } from "@/lib/utils/format";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const [site, menu] = await Promise.all([getSite(), loadMenu()]);
  const goods = menu.categories.map((c) => c.name.toLowerCase()).join(", ");
  return {
    ...(await pageMeta({
      title: homeTitle(site),
      description:
        site.home_description ||
        `Mua ${goods || "hàng"} ở ${site.name}. Đặt hàng không cần tài khoản, xem hàng rồi mới trả tiền, giao tận nhà.`,
      path: "/",
    })),
    title: { absolute: homeTitle(site) },
  };
}

const BEST = 10;

export default async function HomePage() {
  const [store, site, menu, catalog, banners, sellers, news] = await Promise.all([
    getStore(),
    getSite(),
    loadMenu(),
    getCatalog(),
    getBanners(),
    getBestSellers(),
    getNews().catch(() => ({ items: [], topics: [] })),
  ]);
  if (!store) return null;
  const sale = catalog
    .filter((p) => p.old_price && p.in_stock)
    .sort((a, b) => percentOff(b.price, b.old_price) - percentOff(a.price, a.old_price));
  const ends = sale.flatMap((p) => p.sale_until ?? []).sort()[0];
  const best = [...sellers, ...catalog.filter((p) => p.in_stock && !sellers.some((s) => s.id === p.id))].slice(0, BEST);

  return (
    <main className="wrap flex flex-col gap-3.5 pt-3 pb-8 lg:gap-6 lg:pt-[18px] lg:pb-14">
      <h1 className="sr-only">
        {site.name}: {site.tagline.toLowerCase()}
      </h1>
      {!catalog.length && (
        <Notice
          title="Chưa tải được sản phẩm"
          action={
            <Link href={PAGES.products} className="btn btn-main">
              Thử lại
            </Link>
          }
        >
          Cửa hàng đang cập nhật hàng. Bạn thử lại sau ít phút nhé.
        </Notice>
      )}
      <HomeSections
        parts={{
          hero: (
            <HeroRow
              column={
                <nav aria-label="Danh mục sản phẩm" className="rounded-card hidden self-start bg-white p-2.5 lg:block">
                  <ul>
                    {menu.categories.map((c) => (
                      <li key={c.path}>
                        <Link
                          href={c.path}
                          className="hover:bg-photo flex min-h-[58px] items-center gap-3 rounded-lg px-2 font-medium"
                        >
                          <span className="relative size-12 flex-none overflow-hidden rounded-lg bg-[#eaf5ee]">
                            <Photo src={c.image} alt="" sizes="48px" className="object-cover object-[50%_60%]" />
                          </span>
                          <span className="flex-1">{c.name}</span>
                          <span className="text-muted text-sm">{c.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {menu.hasSale && (
                    <Link
                      href={PAGES.sale}
                      className="bg-sale-soft text-sale-ink mt-1.5 flex min-h-[52px] items-center gap-3 rounded-lg px-3.5 font-semibold hover:underline"
                    >
                      <Ticket aria-hidden size={22} />
                      Đang giảm giá
                    </Link>
                  )}
                </nav>
              }
              hero={<Hero banners={banners} products={catalog} menu={menu} />}
              tiles={<SideTiles products={catalog} menu={menu} skip={heroLine(banners, catalog)} />}
            />
          ),
          categories: (
            <CategoryGrid>
              {" "}
              <ul className="grid grid-cols-3 gap-2 md:grid-cols-6">
                {menu.categories.map((c) => (
                  <li key={c.path}>
                    <Link
                      href={c.path}
                      className="rounded-card flex h-full flex-col items-center gap-0.5 bg-white px-1 pt-2 pb-2.5 text-center text-sm font-medium"
                    >
                      <span className="relative h-[70px] w-[76px]">
                        <Photo src={c.image} alt="" sizes="76px" className="object-cover object-[50%_62%]" />
                      </span>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </CategoryGrid>
          ),
          benefits: <Benefits />,
          sale: sale.length > 0 && (
            <section
              aria-labelledby="giam-gia"
              className="bg-sale flex flex-col gap-3 rounded-[14px] p-3 text-white lg:gap-4 lg:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-1 flex-wrap items-center justify-between gap-x-[18px] gap-y-2 lg:justify-start">
                  <h2 id="giam-gia" className="heading">
                    <SectionTitle of="sale">Giảm giá hôm nay</SectionTitle>
                  </h2>
                  {ends && <Countdown until={ends} />}
                </div>
                <Link
                  href={PAGES.sale}
                  className="inline-flex min-h-11 items-center font-semibold hover:underline max-lg:hidden"
                >
                  Xem hết
                </Link>
              </div>
              <ul className="text-ink grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5">
                {sale.slice(0, 5).map((p, i) => (
                  <li key={p.id} className={`grid ${i === 4 ? "max-lg:hidden" : ""}`}>
                    <ProductCard product={p} stock />
                  </li>
                ))}
              </ul>
              {sale.length > 4 && (
                <Link
                  href={PAGES.sale}
                  className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4 lg:hidden"
                >
                  Xem hết hàng giảm giá
                </Link>
              )}
            </section>
          ),
          best: best.length > 0 && (
            <section aria-labelledby="ban-chay" className="flex flex-col gap-3 lg:gap-4">
              <div className="-mx-3 flex gap-2 overflow-x-auto px-3 lg:mx-0 lg:flex-wrap lg:px-0">
                <h2 id="ban-chay" className="chip chip-on font-semibold">
                  <SectionTitle of="best">Bán chạy</SectionTitle>
                </h2>
                {menu.categories.map((c) => (
                  <Link key={c.path} href={c.path} className="chip font-semibold">
                    {c.name}
                  </Link>
                ))}
              </div>
              <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5">
                {best.map((p, i) => (
                  <li key={p.id} className={`grid ${i > 7 ? "max-lg:hidden" : ""}`}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
              {catalog.length > best.length && (
                <Link href={PAGES.products} className="btn btn-line self-center">
                  Xem thêm {catalog.length - best.length} món
                </Link>
              )}
            </section>
          ),
          news: news.items.length > 0 && (
            <section aria-labelledby="tin" className="flex flex-col gap-3.5">
              <h2 id="tin" className="heading">
                <Link href={PAGES.news} className="hover:text-green-ink">
                  <SectionTitle of="news">Tin tức</SectionTitle>
                </Link>
              </h2>
              <ul className="grid gap-2.5 md:grid-cols-3 lg:gap-3.5">
                {news.items.slice(0, 3).map((a) => (
                  <li key={a.id} className="grid">
                    <ArticleCard article={a} />
                  </li>
                ))}
              </ul>
            </section>
          ),
        }}
      />
    </main>
  );
}

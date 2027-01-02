import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { money, percentOff } from "@/lib/utils/format";
import { PAGES, productPath } from "@/lib/utils/urls";
import type { Menu } from "@/lib/store/menu";
import type { Banner, Product } from "@/types/store";

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const art = "object-contain object-[100%_100%]";

/**
 * Khung lớn đầu trang chủ. Cửa hàng có đặt banner ở trang quản trị thì hiện banner, vuốt ngang khi có nhiều.
 * Chưa có banner thì tự lấy danh mục đang giảm nhiều nhất, chưa giảm gì thì lấy món bán chạy nhất.
 */
export function Hero({ banners, products, menu }: { banners: Banner[]; products: Product[]; menu: Menu }) {
  if (banners.length) {
    return (
      <ul aria-label="Khuyến mãi" className="rounded-card flex snap-x snap-mandatory overflow-x-auto">
        {banners.map((b, i) => {
          const href = bannerPath(b, menu, products);
          const picture = <Photo src={b.image} alt={b.alt} sizes="(min-width: 1024px) 750px, 100vw" eager={i === 0} />;
          const box = "bg-photo relative block aspect-[9/4] w-full lg:aspect-auto lg:h-full lg:min-h-[360px]";
          return (
            <li key={b.id} className="w-full flex-none snap-start">
              {href ? (
                <Link href={href} className={box}>
                  {picture}
                </Link>
              ) : (
                <div className={box}>{picture}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  const offs = products.filter((p) => p.in_stock).map((p) => ({ p, off: percentOff(p.price, p.old_price) }));
  const top = offs.sort((a, b) => b.off - a.off)[0];
  if (!top) return null;
  const line = menu.categories.find((c) => c.name === top.p.product_line);
  const title = top.off ? [line?.name ?? "Đang giảm", `giảm đến ${top.off}%`] : [top.p.name];
  return (
    <Link
      href={top.off && line ? line.path : productPath(top.p)}
      className="bg-yellow rounded-card relative block min-h-[190px] overflow-hidden lg:min-h-[360px]"
    >
      <span className="absolute right-[-4%] bottom-[-10%] h-[124%] w-[60%]">
        <Photo src={top.p.image} alt="" sizes="(min-width: 1024px) 460px, 60vw" className={art} eager />
      </span>
      <span className="relative flex w-[58%] flex-col items-start gap-2 p-[18px] lg:gap-3.5 lg:p-10">
        <b className="text-[27px] leading-[1.1] font-extrabold tracking-[-0.02em] lg:text-[50px]">
          {title.map((t) => (
            <span key={t} className="block">
              {t}
            </span>
          ))}
        </b>
        <span className="text-[15px] leading-[1.45] lg:text-lg">
          {top.off ? top.p.name : `Giá ${money(top.p.price)}`}
        </span>
        <span className="bg-ink rounded-btn inline-flex min-h-11 items-center px-5 font-semibold text-white">
          {line ? `Mua ${lowerFirst(line.name)}` : "Xem ngay"}
        </span>
      </span>
    </Link>
  );
}

const bannerPath = ({ link }: Banner, menu: Menu, products: Product[]) =>
  link.type === "product"
    ? productPath(products.find((p) => p.id === link.value) ?? { id: link.value })
    : link.type === "line"
      ? menu.categories.find((c) => c.name === link.value)?.path
      : link.type === "points"
        ? PAGES.points
        : undefined;

/** Hai khung nhỏ cạnh khung lớn: hai danh mục khác, kèm giá thấp nhất. */
export function SideTiles({ products, menu, skip }: { products: Product[]; menu: Menu; skip?: string }) {
  const tiles = menu.categories
    .filter((c) => c.name !== skip)
    .map((c) => ({
      ...c,
      from: Math.min(...products.filter((p) => p.product_line === c.name && p.in_stock).map((p) => p.price)),
    }))
    .filter((c) => Number.isFinite(c.from))
    .sort((a, b) => b.from - a.from)
    .slice(0, 2);
  if (tiles.length < 2) return null;
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1 lg:gap-3.5">
      {tiles.map((c, i) => (
        <Link
          key={c.path}
          href={c.path}
          className={`rounded-card relative block min-h-[120px] overflow-hidden lg:min-h-[172px] ${i ? "bg-[#d8efdf]" : "bg-[#ffd3c4]"}`}
        >
          <span className="absolute right-[-8%] bottom-[-18%] h-[124%] w-[62%]">
            <Photo src={c.image} alt="" sizes="(min-width: 1024px) 190px, 30vw" className={art} />
          </span>
          <span className="relative flex w-[66%] flex-col items-start gap-2 p-3.5 lg:w-[60%] lg:p-5">
            <b className="text-lg leading-[1.1] font-extrabold tracking-[-0.02em] lg:text-[23px]">{c.name}</b>
            <span className="text-sm leading-[1.45] whitespace-nowrap">từ {money(c.from)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Danh mục sẽ hiện ở khung lớn, để khung nhỏ không lặp lại. */
export const heroLine = (banners: Banner[], products: Product[]) =>
  banners.length
    ? undefined
    : [...products]
        .filter((p) => p.in_stock)
        .sort((a, b) => percentOff(b.price, b.old_price) - percentOff(a.price, a.old_price))[0]?.product_line;

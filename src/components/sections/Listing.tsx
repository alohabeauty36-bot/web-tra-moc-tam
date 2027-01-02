"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ProductCard } from "@/components/cards/ProductCard";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { useLiveProducts } from "@/hooks/useLive";
import { filterProducts, PER_PAGE, PRICES, SORTS, type Filters } from "@/lib/store/filters";
import { pagePath, withSlash } from "@/lib/utils/urls";
import type { Product } from "@/types/store";

type Props = {
  title: string;
  /** Mọi sản phẩm lọc được, không chỉ của danh mục đang mở, để khách tích thêm danh mục khác. */
  products: Product[];
  categories: string[];
  start?: Partial<Filters>;
  page?: number;
  /** Địa chỉ trang, để link Xem thêm dẫn tới /trang/2. Trống thì chỉ xem thêm tại chỗ. */
  path?: string;
  empty?: ReactNode;
};

/**
 * Lưới sản phẩm có lọc và sắp xếp. Máy chủ vẽ sẵn trang đầu nên Google đọc được; lọc chạy ngay trên máy khách,
 * không đổi địa chỉ, nên không sinh ra hàng loạt địa chỉ trùng nội dung.
 */
export function Listing({ title, products: built, categories, start, page = 1, path, empty }: Props) {
  const products = useLiveProducts(built);
  const first = useMemo<Filters>(
    () => ({ lines: [], prices: [], sale: false, stock: false, sort: "ban-chay", ...start }),
    [start],
  );
  const [filters, setFilters] = useState(first);
  const [shown, setShown] = useState(PER_PAGE);
  const [open, setOpen] = useState(false);
  const key = `loc:${path ?? title}`;
  const touched = filters !== first;
  useEffect(() => {
    // Xem sản phẩm rồi bấm quay lại thì giữ nguyên bộ lọc và số món đang mở
    const saved = sessionStorage.getItem(key);
    if (!saved || !isBack()) return;
    const old = JSON.parse(saved) as { filters: Filters | null; shown: number };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ đọc được bộ nhớ trình duyệt sau khi trang đã vẽ khớp với máy chủ
    if (old.filters) setFilters(old.filters);
    setShown(old.shown);
  }, [key]);
  useEffect(
    () => sessionStorage.setItem(key, JSON.stringify({ filters: touched ? filters : null, shown })),
    [key, filters, touched, shown],
  );

  const change = (next: Partial<Filters>) => {
    setFilters({ ...filters, ...next });
    setShown(PER_PAGE);
  };
  const list = filterProducts(products, filters);
  const skip = touched ? 0 : (page - 1) * PER_PAGE;
  const items = list.slice(skip, skip + shown);
  const more = list.length - skip - items.length;
  const count = filters.lines.length + filters.prices.length + Number(filters.sale) + Number(filters.stock);
  const panel = <FilterPanel products={products} categories={categories} filters={filters} onChange={change} />;
  const sort = (className: string, label: ReactNode) => (
    <label className={className}>
      {label}
      <select
        value={filters.sort}
        onChange={(e) => change({ sort: e.target.value as Filters["sort"] })}
        className="field min-h-[46px] font-medium max-lg:text-[15px] lg:w-auto"
      >
        {SORTS.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="title">{title}</h1>
          <span aria-live="polite" className="text-muted lg:sr-only">
            {list.length} món
          </span>
        </div>
        {sort("text-muted hidden items-center gap-2.5 whitespace-nowrap lg:flex", "Sắp xếp")}
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="field flex min-h-[46px] items-center justify-center gap-2 text-[15px] font-medium"
        >
          <SlidersHorizontal aria-hidden size={18} />
          {count ? `Lọc (${count})` : "Lọc"}
        </button>
        {sort("grid", <span className="sr-only">Sắp xếp</span>)}
      </div>
      {open && (
        <Dialog title="Lọc sản phẩm" onClose={() => setOpen(false)}>
          {panel}
          <button type="button" onClick={() => setOpen(false)} className="btn btn-main sticky bottom-0 mt-4 w-full">
            Xem {list.length} món
          </button>
        </Dialog>
      )}
      <div className="flex items-start gap-7">
        <aside
          aria-label="Lọc sản phẩm"
          className="rounded-card hidden w-[260px] flex-none bg-white px-[22px] py-5 lg:block"
        >
          {panel}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-7">
          {items.length ? (
            <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:gap-3.5">
              {items.map((p, i) => (
                <li key={p.id} className="grid">
                  <ProductCard
                    product={p}
                    heading="h2"
                    eager={i < 2}
                    sizes="(min-width: 1024px) 340px, (min-width: 768px) 33vw, 50vw"
                  />
                </li>
              ))}
            </ul>
          ) : (
            (empty ?? (
              <Notice
                title="Không có món nào khớp"
                action={
                  <button
                    type="button"
                    className="btn btn-line"
                    onClick={() => change({ lines: [], prices: [], sale: false, stock: false })}
                  >
                    Bỏ hết bộ lọc
                  </button>
                }
              >
                Bạn bỏ bớt điều kiện lọc để thấy thêm hàng.
              </Notice>
            ))
          )}
          <div className="flex flex-wrap justify-center gap-3 empty:hidden">
            {page > 1 && !touched && path && (
              <Link href={pagePath(path, page - 1)} className="btn btn-line">
                Trang trước
              </Link>
            )}
            {more > 0 &&
              (path && !touched && shown === PER_PAGE ? (
                // Link thật để Google đi tiếp được; khách bấm thì mở thêm ngay tại chỗ
                <a
                  href={withSlash(pagePath(path, page + 1))}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    setShown(shown + PER_PAGE);
                  }}
                  className="btn btn-line"
                >
                  Xem thêm {Math.min(PER_PAGE, more)} món
                </a>
              ) : (
                <button type="button" onClick={() => setShown(shown + PER_PAGE)} className="btn btn-line">
                  Xem thêm {Math.min(PER_PAGE, more)} món
                </button>
              ))}
          </div>
        </div>
      </div>
    </>
  );
}

let wentBack = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    wentBack = true;
    setTimeout(() => (wentBack = false), 1500);
  });
}
const isBack = () => wentBack;

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

function FilterPanel({
  products,
  categories,
  filters,
  onChange,
}: {
  products: Product[];
  categories: string[];
  filters: Filters;
  onChange: (next: Partial<Filters>) => void;
}) {
  // Số cạnh mỗi ô: bao nhiêu món khớp nếu chọn ô đó cùng các điều kiện khác đang chọn
  const count = (with_: Partial<Filters>) => filterProducts(products, { ...filters, ...with_ }).length;
  return (
    <div className="flex flex-col">
      <fieldset>
        <legend className="leading-8 font-bold">Danh mục</legend>
        {categories.map((name) => (
          <Check
            key={name}
            checked={filters.lines.includes(name)}
            onChange={() => onChange({ lines: toggle(filters.lines, name) })}
            count={count({ lines: [name] })}
          >
            {name}
          </Check>
        ))}
      </fieldset>
      <fieldset className="border-line mt-3.5 border-t pt-3.5">
        <legend className="float-left w-full leading-8 font-bold">Giá</legend>
        <div className="clear-both">
          {PRICES.map((p) => (
            <Check
              key={p.id}
              checked={filters.prices.includes(p.id)}
              onChange={() => onChange({ prices: toggle(filters.prices, p.id) })}
              count={count({ prices: [p.id] })}
            >
              {p.name}
            </Check>
          ))}
        </div>
      </fieldset>
      <div className="border-line mt-3.5 border-t pt-2.5">
        <Check checked={filters.sale} onChange={() => onChange({ sale: !filters.sale })} count={count({ sale: true })}>
          Đang giảm giá
        </Check>
        <Check
          checked={filters.stock}
          onChange={() => onChange({ stock: !filters.stock })}
          count={count({ stock: true })}
        >
          Còn hàng
        </Check>
      </div>
    </div>
  );
}

const Check = ({
  checked,
  onChange,
  count,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  count: number;
  children: ReactNode;
}) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
    <input type="checkbox" checked={checked} onChange={onChange} className="accent-green size-5 flex-none" />
    <span className="flex-1">{children}</span>
    <span className="text-muted text-sm">{count}</span>
  </label>
);

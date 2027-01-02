"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProductCard } from "@/components/cards/ProductCard";
import { Loading, Notice } from "@/components/ui/Notice";
import { useLoad } from "@/hooks/useLoad";
import { getProduct } from "@/lib/api/client";
import { ApiError } from "@/lib/api/error";
import { favorites, toggleFavorite } from "@/lib/store/choices";
import { useReady } from "@/lib/store/stored";
import type { ProductDetail } from "@/types/store";
import { LoadError } from "./MembersOnly";
import { PAGES } from "@/lib/utils/urls";

const STEP = 24;
const loadAll = async (ids: string[]) => {
  const all = await Promise.all(
    ids.map((id) =>
      getProduct(id).catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 404) return null; // món không còn bán
        throw e;
      }),
    ),
  );
  return all.filter((p): p is ProductDetail => !!p);
};

export function Favorites() {
  const ready = useReady();
  const ids = favorites.use();
  const [shown, setShown] = useState(STEP);
  const wanted = ids.slice(0, shown);
  // Bỏ thích một món thì chỉ ẩn món đó, không tải lại cả danh sách
  const { data, error, reload } = useLoad(ready && ids.length ? `thich:${shown}` : "", () => loadAll(wanted));
  const list = data?.filter((p) => ids.includes(p.id));
  return (
    <>
      <div>
        <h1 className="title lg:text-[40px]">Yêu thích</h1>
        <p className="text-muted mt-1">Danh sách này lưu trên máy bạn đang dùng.</p>
      </div>
      {!ready ? (
        <Loading />
      ) : !ids.length ? (
        <Notice
          title="Chưa có món yêu thích"
          action={
            <Link href={PAGES.products} className="btn btn-main">
              Xem sản phẩm
            </Link>
          }
        >
          Bấm hình trái tim ở trang sản phẩm để lưu lại.
        </Notice>
      ) : error ? (
        <LoadError error={error} reload={reload} />
      ) : !list ? (
        <Loading />
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:gap-4 xl:grid-cols-4">
          {list.map((p) => (
            <li key={p.id} className="relative flex flex-col *:first:flex-1">
              <ProductCard product={p} heading="h2" />
              <button
                type="button"
                aria-label={`Bỏ yêu thích ${p.name}`}
                onClick={() => toggleFavorite(p.id)}
                className="icon-btn hover:text-sale shadow-card absolute top-1 left-1 bg-white"
              >
                <X aria-hidden size={20} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {ids.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + STEP)} className="btn btn-line self-center">
          Xem thêm
        </button>
      )}
    </>
  );
}

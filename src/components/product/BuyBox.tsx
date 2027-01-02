"use client";

import { Heart, MessageCircle, PackageCheck, Share2, ShoppingBag, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSite } from "@/components/layout/SiteProvider";
import { soldText } from "@/components/cards/ProductCard";
import { StarIcon } from "@/components/ui/Stars";
import { Stepper } from "@/components/ui/Stepper";
import { toast } from "@/components/ui/Toast";
import { useLiveDetail } from "@/hooks/useLive";
import { addToCart, defaultVariant } from "@/lib/store/cart";
import { favorites, toggleFavorite } from "@/lib/store/choices";
import { shows } from "@/lib/store/site";
import { money, number, percentOff, score } from "@/lib/utils/format";
import type { Product } from "@/types/store";
import { PAGES } from "@/lib/utils/urls";

type Props = { product: Product; freeShipFrom: number };

/** Giá, chọn loại, số lượng và nút mua. Trên điện thoại hai nút mua nằm cố định ở cuối màn hình. */
export function BuyBox({ product, freeShipFrom }: Props) {
  const site = useSite();
  const { zalo } = site;
  const p = useLiveDetail(product);
  const rated = !!p.rating?.total && shows(site, "reviews");
  const sold = shows(site, "sold") && soldText(p.sold);
  const router = useRouter();
  const [variantId, setVariantId] = useState(() => defaultVariant(p)?.id);
  const [quantity, setQuantity] = useState(1);
  const liked = favorites.use().includes(p.id);
  const variant = p.variants?.find((v) => v.id === variantId);
  const now = variant ?? p;
  const old = now.old_price ?? 0;
  const off = percentOff(now.price, old);

  const add = () => {
    const ok = addToCart(p, variant, quantity);
    if (!ok)
      toast("Giỏ đã đủ 50 loại hàng, đặt đơn này trước nhé", {
        bad: true,
        link: { href: PAGES.cart, text: "Xem giỏ" },
      });
    return ok;
  };
  const addOnly = () =>
    add() &&
    toast(`Đã thêm ${number(quantity)} ${variant ? variant.name : "món"} vào giỏ`, {
      link: { href: PAGES.cart, text: "Xem giỏ" },
    });
  const buyNow = () => add() && router.push(PAGES.cart);
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Đã chép link sản phẩm");
      }
    } catch {
      // khách đóng bảng chia sẻ
    }
  };
  const buttons = (
    <>
      <button type="button" disabled={!now.in_stock} onClick={addOnly} className="btn btn-line flex-1 px-2 lg:min-h-14">
        <ShoppingBag aria-hidden size={22} className="max-lg:hidden" />
        Thêm vào giỏ
      </button>
      <button type="button" disabled={!now.in_stock} onClick={buyNow} className="btn btn-main flex-1 px-2 lg:min-h-14">
        {now.in_stock ? "Mua ngay" : "Hết hàng"}
      </button>
    </>
  );

  return (
    <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
      <div className="flex flex-col gap-3.5 max-lg:-mx-3 max-lg:bg-white max-lg:px-4 max-lg:pt-5 max-lg:pb-2 max-lg:md:-mx-6 lg:gap-5">
        <div className="flex items-start gap-1.5 max-lg:order-2 lg:gap-3">
          <h1 className="flex-1 text-[21px] leading-[29px] font-semibold lg:text-[32px] lg:leading-[42px] lg:font-bold">
            {p.name}
          </h1>
          <button
            type="button"
            aria-label="Lưu yêu thích"
            aria-pressed={liked}
            onClick={() => toggleFavorite(p.id)}
            className="icon-btn hover:bg-green-soft bg-white"
          >
            <Heart aria-hidden size={24} className={liked ? "fill-sale text-sale" : ""} />
          </button>
          <button type="button" aria-label="Chia sẻ" onClick={share} className="icon-btn hover:bg-green-soft bg-white">
            <Share2 aria-hidden size={22} />
          </button>
        </div>
        {(rated || sold) && (
          <p className="text-muted flex flex-wrap items-center gap-x-3 gap-y-1.5 max-lg:order-3">
            {rated && p.rating && (
              <a href="#danh-gia" className="flex items-center gap-[5px] hover:underline">
                <StarIcon size={18} />
                <b className="text-ink font-semibold">{score(p.rating.average)}</b> ({number(p.rating.total)} đánh giá)
              </a>
            )}
            {sold && <span>Đã bán {number(p.sold ?? 0)}</span>}
          </p>
        )}
        <p aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-1 max-lg:order-1">
          <b className={`text-[30px] leading-[1.2] font-bold lg:text-[40px] ${off ? "text-sale" : ""}`}>
            {money(now.price)}
          </b>
          {off > 0 && (
            <>
              <s className="text-muted text-[17px]">
                <span className="sr-only">Giá gốc </span>
                {money(old)}
              </s>
              <span className="bg-sale rounded-lg px-[9px] py-[3px] text-sm font-bold text-white">-{off}%</span>
            </>
          )}
        </p>
      </div>
      <div className="flex flex-col gap-3.5 max-lg:-mx-3 max-lg:bg-white max-lg:px-4 max-lg:pt-2 max-lg:pb-5 max-lg:md:-mx-6 lg:gap-5">
        {!!p.variants?.length && (
          <fieldset>
            <legend className="float-left mb-3 flex w-full justify-between gap-3">
              <b className="font-semibold">Chọn {(p.variant_name || "loại").toLowerCase()}</b>
              {off > 0 && <span className="text-sale-ink font-semibold">Tiết kiệm {money(old - now.price)}</span>}
            </legend>
            <div
              className={`clear-both grid gap-2 lg:gap-3 ${p.variants.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
            >
              {p.variants.map((v) => (
                <label
                  key={v.id}
                  className={`has-focus-visible:outline-ink rounded-card flex cursor-pointer flex-col items-center gap-0.5 border-2 px-1 py-3 text-center text-[13px] leading-5 has-focus-visible:outline-3 lg:text-sm ${
                    v.id === variantId ? "border-green bg-green-soft" : "border-[#cdd6cf] bg-white"
                  } ${v.in_stock ? "" : "cursor-not-allowed opacity-55"}`}
                >
                  <input
                    type="radio"
                    name="loai"
                    value={v.id}
                    checked={v.id === variantId}
                    disabled={!v.in_stock}
                    onChange={() => setVariantId(v.id)}
                    className="sr-only"
                  />
                  <b className="text-base leading-6 font-semibold">{v.name}</b>
                  <span className="text-[15px] font-semibold">{money(v.price)}</span>
                  {!v.in_stock ? (
                    <span>Hết hàng</span>
                  ) : v.old_price ? (
                    <span className="text-sale-ink">Giảm {money(v.old_price - v.price)}</span>
                  ) : null}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-x-[18px] gap-y-3">
          <b className="font-semibold max-lg:flex-1">Số lượng</b>
          <Stepper value={quantity} onChange={setQuantity} label="Số lượng" />
          {!!now.left && <span className="text-sale-ink text-sm font-medium">Chỉ còn {now.left}</span>}
          <span className="text-muted ml-auto max-lg:hidden">
            Tạm tính <b className="text-ink text-xl font-bold">{money(now.price * quantity)}</b>
          </span>
        </div>
        <div className="flex gap-3 max-lg:hidden">{buttons}</div>
      </div>
      <ul className="rounded-card grid gap-x-5 gap-y-3.5 bg-white px-5 py-[18px] text-[15px] sm:grid-cols-2">
        {freeShipFrom > 0 && (
          <li className="flex gap-2.5">
            <Truck aria-hidden size={22} className="text-green flex-none" />
            Miễn phí giao từ {money(freeShipFrom)}
          </li>
        )}
        <li className="flex gap-2.5">
          <PackageCheck aria-hidden size={22} className="text-green flex-none" />
          Xem hàng trước khi trả tiền
        </li>
        {zalo && (
          <li>
            <a
              href={zalo}
              target="_blank"
              rel="noopener"
              className="text-green flex gap-2.5 font-semibold hover:underline"
            >
              <MessageCircle aria-hidden size={22} />
              Hỏi cửa hàng qua Zalo
            </a>
          </li>
        )}
      </ul>
      <div className="bar gap-2.5">{buttons}</div>
    </div>
  );
}

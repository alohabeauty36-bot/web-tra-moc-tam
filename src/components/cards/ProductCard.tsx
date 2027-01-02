"use client";

import Link from "next/link";
import { useSite } from "@/components/layout/SiteProvider";
import { Photo } from "@/components/ui/Photo";
import { StarIcon } from "@/components/ui/Stars";
import { useLiveCard } from "@/hooks/useLive";
import { shows } from "@/lib/store/site";
import { money, number, percentOff, score } from "@/lib/utils/format";
import { productPath } from "@/lib/utils/urls";
import type { Product } from "@/types/store";
import { AddButton } from "./AddButton";

/** Số đã bán quá nhỏ thì không khoe, cùng quy tắc với Mini App. */
export const soldText = (sold = 0) => (sold >= 10 ? `đã bán ${number(sold)}` : "");

type Props = { product: Product; sizes?: string; eager?: boolean; stock?: boolean; heading?: "h2" | "h3" };

/** stock: hiện thanh số lượng còn lại thay cho sao, dùng ở khung giảm giá. */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 260px, (min-width: 768px) 25vw, 50vw",
  eager,
  stock,
  heading: Heading = "h3",
}: Props) {
  const p = useLiveCard(product);
  const off = percentOff(p.price, p.old_price);
  const site = useSite();
  const rated = !!p.rating?.total && shows(site, "reviews");
  const facts = [rated && p.rating ? score(p.rating.average) : "", shows(site, "sold") ? soldText(p.sold) : ""]
    .filter(Boolean)
    .join(", ");
  return (
    <article className="group rounded-card relative flex min-w-0 flex-col overflow-hidden bg-white transition-shadow hover:shadow-[0_6px_22px_rgb(23_33_28/0.14)]">
      <div className="bg-photo relative aspect-square">
        <Photo
          src={p.image}
          alt={p.name}
          sizes={sizes}
          eager={eager}
          className={`object-cover ${p.in_stock ? "" : "opacity-50"}`}
        />
        {off > 0 && (
          <span className="bg-yellow text-ink rounded-bl-card absolute top-0 right-0 px-2.5 py-[5px] text-[15px] leading-5 font-bold">
            -{off}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <b className={`text-[19px] leading-7 font-bold lg:text-[22px] ${off ? "text-sale" : ""}`}>{money(p.price)}</b>
          {off > 0 && (
            <s className="text-muted text-sm">
              <span className="sr-only">Giá gốc </span>
              {money(p.old_price ?? 0)}
            </s>
          )}
        </p>
        <Heading className="min-h-[42px] flex-1 text-[15px] leading-[21px] font-normal">
          <Link
            href={productPath(p.id)}
            prefetch={false}
            className="group-hover:text-green-ink after:absolute after:inset-x-0 after:top-0 after:bottom-[68px]"
          >
            {p.name}
          </Link>
        </Heading>
        {stock && p.left ? (
          <p className="relative h-[22px] overflow-hidden rounded-full bg-[#ffd9cd] text-center text-[13px] leading-[22px] font-semibold">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 bg-[#ff9a78]"
              style={{ width: `${Math.min(100, p.left * 10)}%` }}
            />
            <span className="relative">Còn {p.left} món</span>
          </p>
        ) : (
          <p className="text-muted flex min-h-[22px] items-center gap-[5px] text-[13px] leading-[22px]">
            {rated && <StarIcon size={15} />}
            {facts}
          </p>
        )}
        <AddButton product={p} />
      </div>
    </article>
  );
}

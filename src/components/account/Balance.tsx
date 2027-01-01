"use client";

import { useLoad } from "@/hooks/useLoad";
import { getPoints } from "@/lib/api/client";
import { session } from "@/lib/store/session";
import { money, number } from "@/lib/utils/format";
import type { Points } from "@/types/store";

/** Khung xanh đầu trang: tên, điểm và hạng. */
export function Balance({ points: given }: { points?: Points }) {
  const me = session.use();
  const load = useLoad(given || !me ? "" : "diem", getPoints);
  const points = given ?? load.data;
  const tier = points?.tier;
  const now = tier?.levels.find((l) => l.name === tier.current);
  const next = tier?.levels.find((l) => l.from > tier.spent);
  const about = now
    ? `Thành viên ${now.name}${now.bonus ? `, được cộng thêm ${now.bonus}% điểm` : ""}`
    : points?.point_spend
      ? `Mỗi ${money(points.point_spend)} tiền hàng được 1 điểm khi đơn giao xong`
      : "";
  return (
    <section
      aria-labelledby="chao"
      className="bg-green rounded-card flex flex-wrap items-center gap-x-12 gap-y-4 p-5 text-white lg:gap-y-6 lg:px-8 lg:py-7"
    >
      <div className="flex-[1_1_240px]">
        <h1 id="chao" className="text-[26px] leading-[34px] font-bold break-words">
          Chào {me?.name || "bạn"}
        </h1>
        <p className="text-forest-ink min-h-[22px]">{about}</p>
      </div>
      {!load.error && (
        <p className="flex items-baseline gap-2.5">
          <b className="text-yellow text-[56px] leading-[1.15] font-bold tracking-[-0.01em]">
            {points ? number(points.points) : "…"}
          </b>
          điểm
        </p>
      )}
      {tier && next && (
        <div className="flex basis-full flex-col gap-2">
          <div className="h-2.5 overflow-hidden rounded-full bg-[rgb(255_255_255/0.22)]">
            <div
              className="bg-yellow h-full rounded-full"
              style={{ width: `${Math.min(100, (tier.spent / next.from) * 100)}%` }}
            />
          </div>
          <p className="text-forest-ink text-[15px]">
            Đã mua {money(tier.spent)}. Mua thêm {money(next.from - tier.spent)} để lên hạng {next.name}.
          </p>
        </div>
      )}
    </section>
  );
}

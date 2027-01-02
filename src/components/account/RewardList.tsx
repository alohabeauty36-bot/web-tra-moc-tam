"use client";

import { Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { chosenReward } from "@/lib/store/choices";
import { money, number } from "@/lib/utils/format";
import type { Points } from "@/types/store";
import { PAGES } from "@/lib/utils/urls";

/** Quà đổi bằng điểm. Bấm Đổi là chọn quà cho lần đặt tới, chưa trừ điểm. */
export function RewardList({ points: { points, rewards } }: { points: Points }) {
  const router = useRouter();
  const chosen = chosenReward.use();
  if (!rewards.length) return <Notice title="Cửa hàng chưa có quà đổi điểm">Điểm của bạn vẫn được giữ.</Notice>;
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(270px,100%),1fr))] gap-3.5">
      {rewards.map((r) => {
        const missing = r.points - points;
        const about = [
          `${number(r.points)} điểm`,
          !r.in_stock
            ? "đã hết"
            : missing > 0
              ? `còn thiếu ${number(missing)}`
              : r.discount
                ? `giảm ${money(r.discount)}`
                : "",
        ];
        return (
          <li key={r.id} className="rounded-card flex items-center gap-3.5 bg-white p-4">
            <Gift aria-hidden size={24} className="text-green flex-none" />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{r.name}</h3>
              <p className="text-muted text-sm">{about.filter(Boolean).join(", ")}</p>
            </div>
            {r.in_stock && missing <= 0 && (
              <button
                type="button"
                aria-label={chosen === r.id ? `Bỏ chọn ${r.name}` : `Đổi ${r.name}`}
                onClick={() => {
                  if (chosen === r.id) return chosenReward.set(null);
                  chosenReward.set(r.id);
                  router.push(PAGES.cart);
                }}
                className="btn btn-line min-h-11 px-4"
              >
                {chosen === r.id ? "Bỏ chọn" : "Đổi"}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

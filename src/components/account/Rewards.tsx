"use client";

import { useRouter } from "next/navigation";
import { Loading, Notice } from "@/components/ui/Notice";
import { useLoad } from "@/hooks/useLoad";
import { getPoints } from "@/lib/api/client";
import { chosenReward } from "@/lib/store/choices";
import { money, number } from "@/lib/utils/format";
import { Balance } from "./Balance";
import { LoadError, MembersOnly } from "./MembersOnly";

export const Rewards = () => (
  <MembersOnly title="Điểm và quà tặng" why="Đăng nhập để tích điểm khi mua hàng và đổi lấy quà.">
    <List />
  </MembersOnly>
);

function List() {
  const router = useRouter();
  const { data, error, reload } = useLoad("diem", getPoints);
  const chosen = chosenReward.use();
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Loading />;
  const choose = (id: number) => {
    chosenReward.set(id);
    router.push("/gio-hang");
  };
  return (
    <>
      <Balance points={data} />
      <div>
        <h2 className="heading lg:text-[30px]">Đổi quà</h2>
        <p className="text-muted mt-1">Bấm Đổi, quà được áp vào đơn bạn đặt tiếp theo. Điểm chỉ bị trừ khi đặt đơn.</p>
      </div>
      {data.rewards.length ? (
        <ul className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {data.rewards.map((r) => {
            const missing = r.points - data.points;
            return (
              <li key={r.id} className="card flex flex-col gap-3 p-5">
                <h3 className="text-[17px] font-semibold">{r.name}</h3>
                {r.discount > 0 && <p className="text-muted text-sm">Giảm {money(r.discount)} tiền hàng</p>}
                <p className="text-green-ink mt-auto font-bold">{number(r.points)} điểm</p>
                {!r.in_stock ? (
                  <p className="text-muted flex min-h-[46px] items-center">Đã hết quà này</p>
                ) : missing > 0 ? (
                  <p className="text-muted flex min-h-[46px] items-center">Còn thiếu {number(missing)} điểm</p>
                ) : chosen === r.id ? (
                  <button type="button" onClick={() => chosenReward.set(null)} className="btn btn-line btn-sm">
                    Đã chọn, bấm để bỏ
                  </button>
                ) : (
                  <button type="button" onClick={() => choose(r.id)} className="btn btn-main btn-sm">
                    Đổi<span className="sr-only"> {r.name}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Notice title="Cửa hàng chưa có quà đổi điểm">Điểm của bạn vẫn được giữ.</Notice>
      )}
    </>
  );
}

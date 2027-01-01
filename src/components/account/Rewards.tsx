"use client";

import { Loading } from "@/components/ui/Notice";
import { useLoad } from "@/hooks/useLoad";
import { getPoints } from "@/lib/api/client";
import { Balance } from "./Balance";
import { LoadError, MembersOnly } from "./MembersOnly";
import { RewardList } from "./RewardList";

export const Rewards = () => (
  <MembersOnly title="Điểm và quà tặng" why="Đăng nhập để tích điểm khi mua hàng và đổi lấy quà.">
    <Body />
  </MembersOnly>
);

function Body() {
  const { data, error, reload } = useLoad("diem", getPoints);
  if (error) return <LoadError error={error} reload={reload} />;
  if (!data) return <Loading />;
  return (
    <>
      <Balance points={data} />
      <div>
        <h2 className="heading lg:text-[30px]">Đổi quà</h2>
        <p className="text-muted mt-1">Bấm Đổi, quà được áp vào đơn bạn đặt tiếp theo. Điểm chỉ bị trừ khi đặt đơn.</p>
      </div>
      <RewardList points={data} />
    </>
  );
}

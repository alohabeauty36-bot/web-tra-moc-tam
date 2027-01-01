"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tell: () => void) => {
  const timer = setInterval(tell, 1000);
  return () => clearInterval(timer);
};
const now = () => Math.floor(Date.now() / 1000);
const two = (n: number) => String(n).padStart(2, "0");

/** Đếm ngược tới lúc hết giảm giá sớm nhất. Máy chủ vẽ sẵn ô trống đúng cỡ để trang không bị nhảy. */
export function Countdown({ until }: { until: string }) {
  const time = useSyncExternalStore(subscribe, now, () => 0);
  const left = time ? Math.max(0, Math.floor(Date.parse(until) / 1000) - time) : 0;
  const hours = Math.floor(left / 3600);
  const days = Math.floor(hours / 24);
  const blocks = days
    ? [`${days} ngày`, two(hours % 24), two(Math.floor(left / 60) % 60)]
    : [two(hours), two(Math.floor(left / 60) % 60), two(left % 60)];
  return (
    <span role="timer" aria-label="Thời gian còn lại" className="flex items-center gap-[5px]">
      {blocks.map((text, i) => (
        <span key={i} className="text-sale min-w-9 rounded-md bg-white px-2 py-1 text-center font-bold tabular-nums">
          {time ? text : "--"}
        </span>
      ))}
    </span>
  );
}

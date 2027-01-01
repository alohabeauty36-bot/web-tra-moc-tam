import type { Wheel } from "../../types/store.ts";

/** Góc giữa ô của từng giải, tính từ đỉnh theo chiều kim đồng hồ. Ô rộng đúng theo tỉ lệ trúng. */
export const middles = (prizes: Wheel["prizes"]) => {
  let start = 0;
  return prizes.map((p) => {
    const size = p.rate * 3.6;
    start += size;
    return start - size / 2;
  });
};
const TURNS = 5;
/** Góc mới để giải thứ slot dừng ở kim trên đỉnh, luôn quay tới và ít nhất vài vòng. */
export const nextAngle = (now: number, prizes: Wheel["prizes"], slot: number) =>
  (Math.ceil(now / 360) + TURNS) * 360 - (middles(prizes)[slot] ?? 0);

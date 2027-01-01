const dots = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ".");
export const number = (value: number) => (value < 0 ? `-${dots(-value)}` : dots(value));
export const money = (value: number) => `${number(value)}đ`;
/** 4.9 thành 4,9 */
export const score = (value: number) => value.toFixed(1).replace(".", ",");
export const percentOff = (price: number, old?: number | null) =>
  old && old > price ? Math.round((1 - price / old) * 100) : 0;

const ZONE = "Asia/Ho_Chi_Minh";
const parts = (iso: string) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: ZONE,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
export const date = (iso: string) => {
  const p = parts(iso);
  return `${p.day}/${p.month}/${p.year}`;
};
export const dateTime = (iso: string) => {
  const p = parts(iso);
  return `${p.hour}:${p.minute}, ${p.day}/${p.month}/${p.year}`;
};

/** Cắt ngắn ở chỗ hết từ, cho thẻ mô tả của Google. */
export const clip = (text: string, max = 155) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length <= max ? line : `${line.slice(0, max).replace(/\s+\S*$/, "")}…`;
};

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/store/cart";

export function Stepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const button = "flex size-11 items-center justify-center rounded-card hover:bg-green-soft disabled:text-field";
  return (
    <div
      role="group"
      aria-label={label}
      className="border-field rounded-card flex flex-none items-center border-[1.5px] bg-white"
    >
      <button
        type="button"
        aria-label="Bớt một"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus aria-hidden size={18} />
      </button>
      <output className="min-w-7 text-center font-semibold tabular-nums">{value}</output>
      <button
        type="button"
        aria-label="Thêm một"
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus aria-hidden size={18} />
      </button>
    </div>
  );
}

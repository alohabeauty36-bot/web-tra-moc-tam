import { Star } from "lucide-react";

export const StarIcon = ({ size = 16, on = true }: { size?: number; on?: boolean }) => (
  <Star aria-hidden size={size} strokeWidth={on ? 0 : 1.5} className={on ? "fill-star" : "text-field"} />
);
export const Stars = ({ value }: { value: number }) => (
  <span role="img" aria-label={`${value} trên 5 sao`} className="flex">
    {[1, 2, 3, 4, 5].map((n) => (
      <StarIcon key={n} on={n <= value} />
    ))}
  </span>
);

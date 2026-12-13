import { formatPrice } from "@/lib/format";

export function Price({
  priceCents,
  regularPriceCents,
  isPromo,
  size = "md",
}: {
  priceCents: number;
  regularPriceCents: number;
  isPromo: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  };
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`${sizes[size]} font-semibold text-chocolate-800`}>
        {formatPrice(priceCents)}
      </span>
      {isPromo ? (
        <span className="text-xs text-muted line-through">
          {formatPrice(regularPriceCents)}
        </span>
      ) : null}
    </p>
  );
}

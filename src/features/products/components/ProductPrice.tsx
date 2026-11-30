import { formatPriceCLP } from "@/src/utils/formatPrice";

export default function ProductPrice({
  price,
  discountPrice,
}: {
  price: number;
  discountPrice: number | null;
}) {
  const sale =
    discountPrice !== null && discountPrice >= 0 && discountPrice < price;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 font-semibold tabular-nums text-neutral-950">
      <span className={sale ? "text-[#ad3030]" : undefined}>
        {sale && <span className="sr-only">Precio de oferta: </span>}
        {formatPriceCLP(sale ? discountPrice : price)}
      </span>
      {sale && (
        <del className="text-sm font-normal text-neutral-600">
          <span className="sr-only">Precio anterior: </span>
          {formatPriceCLP(price)}
        </del>
      )}
    </p>
  );
}

import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import ProductImage from "@/src/features/products/components/ProductImage";
import ProductPrice from "@/src/features/products/components/ProductPrice";
import { useStore } from "@/src/store";
import type { CartItem } from "@/src/types";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { lineTotal } from "../pricing";
import { MAX_QUANTITY } from "../rules";

const step =
  "grid size-11 place-items-center enabled:hover:bg-neutral-100 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:text-neutral-400";

export default function CartLine({
  item,
  availableStock,
}: {
  item: CartItem;
  availableStock: number | null;
}) {
  const increase = useStore((s) => s.increaseQuantity);
  const decrease = useStore((s) => s.decreaseQuantity);
  const remove = useStore((s) => s.removeItem);
  const exceedsStock =
    availableStock !== null && item.quantity > availableStock;
  const canIncrease =
    availableStock !== null &&
    item.quantity < MAX_QUANTITY &&
    item.quantity < availableStock;

  return (
    <li className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-4 py-5 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:gap-x-5">
      <div className="relative aspect-square bg-neutral-100 sm:row-span-2">
        <ProductImage
          src={item.image}
          alt=""
          sizes="(min-width: 640px) 88px, 72px"
        />
      </div>
      <div className="min-w-0 self-center">
        <h2 className="wrap-break-word font-semibold leading-snug">
          {item.name}
        </h2>
        <div className="mt-1 text-sm">
          <span className="sr-only">Precio unitario: </span>
          <ProductPrice price={item.price} discountPrice={item.discountPrice} />
        </div>
        {availableStock !== null && (
          <p
            role={exceedsStock ? "alert" : undefined}
            className={`mt-1 text-xs ${exceedsStock ? "font-medium text-red-800" : "text-neutral-600"}`}
          >
            {availableStock === 0
              ? "Agotado"
              : exceedsStock
                ? `Solo quedan ${availableStock} disponibles. Ajusta la cantidad.`
                : `${availableStock} disponibles actualmente`}
          </p>
        )}
      </div>
      <button
        type="button"
        aria-label={`Quitar ${item.name}`}
        onClick={() => remove(item.id)}
        className="grid size-11 place-items-center justify-self-end text-neutral-600 hover:bg-red-50 hover:text-[#ad3030] focus-visible:outline-2"
      >
        <FiTrash2 aria-hidden="true" />
      </button>
      <div className="col-span-full flex flex-wrap items-end justify-between gap-3 sm:col-span-2">
        <div
          role="group"
          aria-label={`Cantidad de ${item.name}`}
          className="inline-flex items-center border border-neutral-300"
        >
          <button
            type="button"
            className={step}
            disabled={item.quantity <= 1}
            aria-label={`Reducir cantidad de ${item.name}`}
            onClick={() => decrease(item.id)}
          >
            <FiMinus aria-hidden="true" />
          </button>
          <span className="min-w-7 text-center text-sm font-semibold tabular-nums">
            {item.quantity}
          </span>
          <button
            type="button"
            className={step}
            disabled={!canIncrease}
            aria-label={`Aumentar cantidad de ${item.name}`}
            onClick={() => {
              if (availableStock !== null) increase(item.id, availableStock);
            }}
          >
            <FiPlus aria-hidden="true" />
          </button>
        </div>
        <p className="text-right">
          <span className="block text-xs text-neutral-600">Subtotal</span>
          <strong className="tabular-nums">
            {formatPriceCLP(lineTotal(item))}
          </strong>
        </p>
      </div>
    </li>
  );
}

"use client";

<<<<<<< HEAD
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CheckoutSummary from "./CheckoutSummary";
import { CheckoutInput, CheckoutSchema } from "../../auth/schemas/authSchema";
import { Form } from "@/src/shared/components/forms";
import CheckoutDetailsForm from "./CheckoutDetailsForm";
import { useStore } from "@/src/store";
import { createOrder } from "@/actions/create-order-action";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
=======
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStore } from "@/src/store";
import { lineTotal } from "@/src/features/cart/pricing";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import InlineSpinner from "@/src/shared/components/ui/InlineSpinner";
import { CheckoutSchema, type CheckoutInput } from "../schema";
import { useCheckout } from "../use-checkout";
import CheckoutDetailsForm from "./CheckoutDetailsForm";
import CheckoutSummary from "./CheckoutSummary";
>>>>>>> origin/23-nov

export default function CheckoutContainer() {
  const methods = useForm<CheckoutInput>({
    resolver: zodResolver(CheckoutSchema),
<<<<<<< HEAD
    mode: "onChange",
  });

  const router = useRouter();

  const clearCart = useStore((state) => state.clearCart)

  const onSubmit = async (formData: CheckoutInput) => {
    const cart = useStore.getState().cart;

    const subtotal = cart.reduce((acc, item) => {
      const price = item.discountPrice ?? item.price;
      return acc + price * item.quantity;
    }, 0);

    const payload = {
      ...formData,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      subtotal,          
      total: subtotal, 
    };


    const response = await createOrder(payload);

    if (response?.errors) {
      response.errors.forEach((e) => toast.error(e.message));
      return;
    }

    clearCart()
    toast.success("Pedido realizado correctamente");
    router.push("/order/success");
  };

  return (
    <FormProvider {...methods}>
      <Form onSubmit={methods.handleSubmit(onSubmit)}>
        <div className="grid lg:grid-cols-2 gap-10 ">
          <CheckoutDetailsForm />
          <CheckoutSummary />
        </div>
      </Form>
=======
    mode: "onTouched",
  });
  const hydrated = useStore((s) => s.hydrated);
  const empty = useStore((s) => !s.cart.length);
  const total = useStore((s) =>
    s.cart.reduce((sum, item) => sum + lineTotal(item), 0),
  );
  const { submit, pending, error, receipt } = useCheckout();

  if (receipt)
    return (
      <div className="space-y-3 rounded-xl border p-6">
        <p role="status">Tu pedido quedó registrado.</p>
        <a className="underline" href={receipt}>
          Ver comprobante
        </a>
      </div>
    );
  if (!hydrated)
    return (
      <p role="status" className="flex items-center gap-2">
        <InlineSpinner />
        Cargando carrito…
      </p>
    );
  if (empty && !pending)
    return (
      <div className="space-y-3 rounded-xl border p-6">
        <p role="status">Tu carrito está vacío.</p>
        <Link href="/cart" className="underline">
          Volver al carrito
        </Link>{" "}
        ·{" "}
        <Link href="/mi-cuenta/pedidos" className="underline">
          Ver mis pedidos
        </Link>
      </div>
    );
  return (
    <FormProvider {...methods}>
      <form method="post" noValidate onSubmit={methods.handleSubmit(submit)}>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-4 text-red-900"
          >
            {error}{" "}
            <Link className="underline" href="/mi-cuenta/pedidos">
              Ver mis pedidos
            </Link>
          </p>
        )}
        <p role="status" className="sr-only">
          {pending}
        </p>
        <div className="sticky top-0 z-10 mb-4 flex min-h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-3 lg:hidden">
          <strong>Total: {formatPriceCLP(total)}</strong>
          <a
            href="#checkout-summary"
            className="inline-flex min-h-11 items-center text-sm underline"
          >
            Ver resumen
          </a>
        </div>
        <fieldset
          disabled={!!pending}
          aria-busy={!!pending}
          className="min-w-0"
        >
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(20rem,2fr)] lg:gap-8">
            <CheckoutDetailsForm />
            <CheckoutSummary pending={pending} />
          </div>
        </fieldset>
      </form>
>>>>>>> origin/23-nov
    </FormProvider>
  );
}

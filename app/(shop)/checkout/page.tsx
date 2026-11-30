import CheckoutContainer from "@/src/features/checkout/components/CheckoutContainer";
import Heading from "@/src/shared/components/ui/typography/Heading";

export default function CheckoutPage() {
  return (
<<<<<<< HEAD
    <section className="min-h-dvh">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <Heading level={1}>Detalles de la Orden</Heading>
          <p className="text-sm text-zinc-500">
            Completa tus datos para finalizar la compra
=======
    <section className="min-h-[60vh]">
      <div className="container mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="mb-8">
          <Heading level={1}>Finalizar pedido</Heading>
          <p className="text-sm text-zinc-500">
            Completa los datos de entrega y revisa el total antes de confirmar.
>>>>>>> origin/23-nov
          </p>
        </div>
        {/* CONTENT */}
        <CheckoutContainer />
      </div>
    </section>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/23-nov

import CheckoutContainer from "@/src/features/checkout/components/CheckoutContainer";
import Heading from "@/src/shared/components/ui/typography/Heading";

export default function CheckoutPage() {
  return (
    <section className="min-h-[60vh]">
      <div className="container mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="mb-8">
          <Heading level={1}>Finalizar pedido</Heading>
          <p className="text-sm text-zinc-500">
            Completa los datos de entrega y revisa el total antes de confirmar.
          </p>
        </div>
        {/* CONTENT */}
        <CheckoutContainer />
      </div>
    </section>
  );
}

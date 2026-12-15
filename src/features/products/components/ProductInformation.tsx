import {
  productInformationFields,
  readProductInformation,
  type ProductInformation,
} from "../product-information";
import ProductDescription from "./ProductDescription";
import ProductInformationTabs from "./ProductInformationTabs";

export default function ProductInformationSection({
  product,
}: {
  product: ProductInformation & {
    description: string;
    descriptionDocument: string | null;
  };
}) {
  const tabs = [
    {
      id: "description",
      label: "Descripción detallada",
      content: (
        <ProductDescription
          text={product.description}
          document={product.descriptionDocument}
        />
      ),
    },
    ...productInformationFields.flatMap(({ key, label }) => {
      const content = readProductInformation(product[key] ?? "");
      return content?.text
        ? [
            {
              id: key,
              label,
              content: (
                <ProductDescription
                  text={content.text}
                  document={content.document}
                />
              ),
            },
          ]
        : [];
    }),
  ];
  return (
    <section
      id="detalles-producto"
      aria-labelledby="detalles-producto-titulo"
      className="mt-8 min-w-0 scroll-mt-24 space-y-4 border-t border-zinc-200 pt-6 sm:mt-12 sm:pt-8"
    >
      <h2
        id="detalles-producto-titulo"
        className="text-xl font-semibold tracking-tight sm:text-2xl"
      >
        Detalles del producto
      </h2>
      <ProductInformationTabs tabs={tabs} />
    </section>
  );
}

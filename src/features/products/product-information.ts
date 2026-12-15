import {
  descriptionText,
  readDescriptionDocument,
} from "./description-document";

export const productInformationFields = [
  {
    key: "specifications",
    label: "Especificaciones técnicas",
    placeholder: "Ej.: Socket AM5, 4 ranuras DDR5",
  },
  {
    key: "features",
    label: "Características del producto",
    placeholder: "Ej.: Wi-Fi integrado y disipadores M.2",
  },
  {
    key: "compatibility",
    label: "Compatibilidad",
    placeholder: "Ej.: Procesadores AMD Ryzen compatibles",
  },
  {
    key: "boxContents",
    label: "Contenido de la caja",
    placeholder: "Ej.: Placa madre, antena y manual",
  },
  {
    key: "warranty",
    label: "Garantía y condiciones",
    placeholder: "Indica la garantía y las condiciones aplicables al producto.",
  },
] as const;

export const maxProductInformationLength = 3000;
export type ProductInformation = Record<
  (typeof productInformationFields)[number]["key"],
  string | null
>;

const documentPrefix = "tiptap:v1\n";
const documentPrefixPattern = /^tiptap:v1\r?\n/;

export function encodeProductInformation(document: string) {
  return `${documentPrefix}${document}`;
}

export function readProductInformation(value: string) {
  const prefix = documentPrefixPattern.exec(value)?.[0];
  if (!prefix) return { text: value.trim(), document: null };
  const document = readDescriptionDocument(value.slice(prefix.length));
  return document
    ? {
        text: descriptionText(document).trim(),
        document: JSON.stringify(document),
      }
    : null;
}

import { Fragment, type ReactNode } from "react";
import {
  descriptionTypography,
  readDescriptionDocument,
  type DescriptionNode,
} from "../description-document";

function renderNode(node: DescriptionNode): ReactNode {
  const children = node.content?.map((child, index) => (
    <Fragment key={index}>{renderNode(child)}</Fragment>
  ));
  switch (node.type) {
    case "doc":
      return children;
    case "paragraph":
      return <p className="min-h-[1lh]">{children}</p>;
    case "heading":
      return <h3>{children}</h3>;
    case "bulletList":
      return <ul>{children}</ul>;
    case "orderedList":
      return (
        <ol start={node.attrs && "start" in node.attrs ? node.attrs.start : 1}>
          {children}
        </ol>
      );
    case "listItem":
      return <li>{children}</li>;
    case "hardBreak":
      return <br />;
    case "text":
      return (node.marks ?? []).reduce<ReactNode>(
        (text, mark) =>
          mark.type === "bold" ? <strong>{text}</strong> : <em>{text}</em>,
        node.text,
      );
  }
}

export default function ProductDescription({
  text,
  document,
}: {
  text: string;
  document: string | null;
}) {
  const rich = document && readDescriptionDocument(document);
  return (
    <div className={`mt-4 max-w-max ${descriptionTypography}`}>
      {rich ? renderNode(rich) : <p>{text}</p>}
    </div>
  );
}

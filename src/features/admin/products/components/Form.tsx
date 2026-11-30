import type { FormHTMLAttributes } from "react";
import clsx from "clsx";

type Props = FormHTMLAttributes<HTMLFormElement>;

export default function Form(props: Props) {
  const { children, className } = props;

  return (
    <form
      {...props}
      className={clsx(
        "flex min-w-0 flex-col gap-5 text-zinc-950",
        className,
      )}
    >
      {children}
    </form>
  );
}

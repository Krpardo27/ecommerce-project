import { FormHTMLAttributes } from "react";
import clsx from "clsx";

type Props = FormHTMLAttributes<HTMLFormElement>;

export default function Form(props: Props) {
<<<<<<< HEAD
  const { children, className } = props;

  return (
    <form
      {...props}
=======
  const { children, className, method = "post", ...formProps } = props;

  return (
    <form
      {...formProps}
      method={method}
>>>>>>> origin/23-nov
      className={clsx(
        "w-full",
        "flex flex-col",
        "p-3 md:p-6",
        "space-y-6",
        "transition-all duration-200",
        className
      )}
    >
      {children}
    </form>
  );
}

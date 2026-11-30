import type { InputHTMLAttributes } from "react";
import clsx from "clsx";

export const formControlClass =
  "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 shadow-xs transition placeholder:text-zinc-500 focus:border-red-800 focus:outline-2 focus:outline-offset-1 focus:outline-red-800 aria-invalid:border-red-700 disabled:bg-zinc-50 disabled:text-zinc-500";

type Props = InputHTMLAttributes<HTMLInputElement>;

export default function FormInput(props: Props) {
  const { className } = props;

  return <input {...props} className={clsx(formControlClass, className)} />;
}

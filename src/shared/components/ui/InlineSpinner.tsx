import { ImSpinner8 } from "react-icons/im";

export default function InlineSpinner() {
  return (
    <ImSpinner8
      aria-hidden="true"
      className="size-4 shrink-0 motion-safe:animate-spin"
    />
  );
}

"use client";

import { useState, type ComponentPropsWithRef } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import FormInput from "./FormInput";

type Props = Omit<ComponentPropsWithRef<typeof FormInput>, "type">;

export default function PasswordInput({ className = "", ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? FiEyeOff : FiEye;
  return (
    <div className="relative">
      <FormInput
        {...props}
        type={visible ? "text" : "password"}
        className={`pr-12 ${className}`}
      />
      <button
        type="button"
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-controls={props.id}
        disabled={props.disabled}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-red-700"
      >
        <Icon aria-hidden="true" size={18} />
      </button>
    </div>
  );
}

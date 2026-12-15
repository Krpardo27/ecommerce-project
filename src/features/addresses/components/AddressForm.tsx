"use client";

import { useEffect, useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { chileRegions } from "@/src/data/chile";
import {
  FormInput,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import { AddressRequestError, addressError, changeAddress } from "../client";
import { addressSchema, type AddressInput, type SavedAddress } from "../schema";
import AddressSearch from "./AddressSearch";

const inputFields = [
  ["alias", "Alias (Casa, Trabajo)", 50, "text"],
  ["receiverName", "Nombre del destinatario", 100, "text"],
  ["receiverLastName", "Apellido del destinatario", 100, "text"],
  ["phone", "Teléfono móvil", 20, "tel"],
  ["street", "Calle o avenida", 160, "text"],
  ["number", "Número de domicilio", 20, "text"],
  ["apartment", "Depto., oficina o casa (opcional)", 60, "text"],
  ["city", "Ciudad", 100, "text"],
  ["postalCode", "Código postal (opcional)", 7, "text"],
  ["references", "Referencias (opcional)", 300, "text"],
] as const;
const optional = new Set(["apartment", "postalCode", "references"]);
const locationFields = new Set([
  "street",
  "number",
  "region",
  "commune",
  "city",
]);
const formFields = [
  ...inputFields.map(([key]) => key),
  "region",
  "commune",
] as const;

function defaults(address?: SavedAddress): AddressInput {
  return {
    alias: address?.alias ?? "",
    receiverName: address?.receiverName ?? "",
    receiverLastName: address?.receiverLastName ?? "",
    phone: address?.phone ?? "",
    street: address?.street ?? "",
    number: address?.number ?? "",
    city: address?.city ?? "",
    region: address?.region ?? "",
    commune: address?.commune ?? "",
    apartment: address?.apartment ?? "",
    postalCode: address?.postalCode ?? "",
    references: address?.references ?? "",
    coordinates: address?.coordinates,
    isDefault: address?.isDefault ?? false,
  };
}

export default function AddressForm({
  address,
  onSave,
  onCancel,
}: {
  address?: SavedAddress;
  onSave: (address: SavedAddress) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: defaults(address),
    mode: "onTouched",
  });
  const region = useWatch({ control, name: "region" });
  const commune = useWatch({ control, name: "commune" });
  const communes =
    chileRegions.find((entry) => entry.code === region)?.communes ?? [];

  useEffect(() => {
    setFocus("alias");
  }, [setFocus]);

  function a11y(field: keyof AddressInput) {
    return {
      id: `${id}-${field}`,
      "aria-invalid": Boolean(errors[field]),
      "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
    };
  }
  function errorFor(field: keyof AddressInput) {
    const message = errors[field]?.message;
    return message ? (
      <FormErrors id={`${id}-${field}-error`}>{message}</FormErrors>
    ) : null;
  }
  function registerField(field: keyof AddressInput) {
    return register(field, {
      onChange: () => {
        if (locationFields.has(field)) setValue("coordinates", undefined);
        if (field === "region")
          setValue("commune", "", { shouldValidate: true });
      },
    });
  }

  const submit = handleSubmit(async (data) => {
    try {
      const { address: saved } = await changeAddress(
        address
          ? { kind: "edit", id: address.id, address: data }
          : { kind: "create", address: data },
      );
      onSave(saved);
    } catch (error) {
      if (error instanceof AddressRequestError) {
        for (const issue of error.issues) {
          const field = formFields.find(
            (key) => `address.${key}` === issue.path,
          );
          if (field) setError(field, { message: issue.message });
        }
      }
      setError("root", { message: addressError(error) });
    }
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      aria-labelledby={`${id}-title`}
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5"
    >
      <h3 id={`${id}-title`} className="text-lg font-semibold">
        {address ? "Editar dirección" : "Agregar dirección"}
      </h3>
      <fieldset disabled={isSubmitting} className="space-y-4">
        <AddressSearch
          onPick={({ fields }) => {
            for (const field of [
              "street",
              "number",
              "region",
              "city",
              "postalCode",
            ] as const)
              setValue(field, fields[field] ?? "", {
                shouldDirty: true,
                shouldValidate: true,
              });
            setValue("commune", fields.commune ?? "", {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("coordinates", fields.coordinates);
          }}
        />
        <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {inputFields.map(([field, label, maxLength, type]) => (
            <div key={field} className="min-w-0">
              <FormLabel htmlFor={`${id}-${field}`}>{label}</FormLabel>
              <FormInput
                {...a11y(field)}
                type={type}
                maxLength={maxLength}
                required={!optional.has(field)}
                {...registerField(field)}
              />
              {errorFor(field)}
            </div>
          ))}
          <div>
            <FormLabel htmlFor={`${id}-region`}>Región</FormLabel>
            <select
              {...a11y("region")}
              {...registerField("region")}
              value={region}
              required
              className="w-full rounded-xl border border-black/20 p-3 text-sm"
            >
              <option value="">Selecciona una región</option>
              {chileRegions.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            {errorFor("region")}
          </div>
          <div>
            <FormLabel htmlFor={`${id}-commune`}>Comuna</FormLabel>
            <select
              {...a11y("commune")}
              {...registerField("commune")}
              value={commune}
              required
              disabled={!region}
              className="w-full rounded-xl border border-black/20 p-3 text-sm"
            >
              <option value="">Selecciona una comuna</option>
              {communes.map((commune) => (
                <option key={commune}>{commune}</option>
              ))}
            </select>
            {errorFor("commune")}
          </div>
        </div>
        {!address?.isDefault && (
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" {...register("isDefault")} /> Usar como
            dirección predeterminada
          </label>
        )}
      </fieldset>
      {errors.root?.message && (
        <p role="alert" className="text-sm text-red-700">
          {errors.root.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <FormSubmit
          disabled={isSubmitting}
          value={isSubmitting ? "Guardando…" : "Guardar dirección"}
        />
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
          className="min-h-11 px-3 text-sm font-medium underline"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

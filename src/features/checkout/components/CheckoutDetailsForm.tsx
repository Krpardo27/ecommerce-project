"use client";

import { useFormContext } from "react-hook-form";
import { FormInput, FormLabel } from "@/src/shared/components/forms";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import type { CheckoutInput } from "../schema";
import { chileRegions } from "@/src/data/chile";
import { formatRUT } from "@/src/utils/formatRUT";

export default function CheckoutDetailsForm({
  usingSavedAddress = false,
}: {
  usingSavedAddress?: boolean;
}) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CheckoutInput>();

  const selectedRegion = watch("region");
  function accessibility(field: keyof CheckoutInput) {
    return {
      "aria-invalid": !!errors[field],
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
      "aria-required": field !== "apartment",
    };
  }
  const rutField = register("rut");

  const communes =
    chileRegions.find((r) => r.code === selectedRegion)?.communes ?? [];

  const selectClass =
    "w-full border border-black/20 rounded-xl px-4 py-3 text-sm";

  return (
    <div className="min-w-0 space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Datos de contacto</h2>
        {/* RECEPTOR */}
        <div className="space-y-4 ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
            <div>
              <FormLabel htmlFor="receiverName">Nombre</FormLabel>
              <FormInput
                id="receiverName"
                readOnly={usingSavedAddress}
                autoComplete="given-name"
                {...accessibility("receiverName")}
                maxLength={100}
                {...register("receiverName")}
              />
              {errors.receiverName && (
                <FormErrors id="receiverName-error">
                  {errors.receiverName.message}
                </FormErrors>
              )}
            </div>

            <div>
              <FormLabel htmlFor="receiverLastName">Apellido</FormLabel>
              <FormInput
                id="receiverLastName"
                readOnly={usingSavedAddress}
                autoComplete="family-name"
                {...accessibility("receiverLastName")}
                maxLength={100}
                {...register("receiverLastName")}
              />
              {errors.receiverLastName && (
                <FormErrors id="receiverLastName-error">
                  {errors.receiverLastName.message}
                </FormErrors>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* RUT */}
            <div>
              <FormLabel htmlFor="rut">RUT</FormLabel>
              <FormInput
                id="rut"
                {...accessibility("rut")}
                maxLength={10}
                {...rutField}
                onChange={(e) => {
                  const clean = e.target.value
                    .toLowerCase()
                    .replace(/[^0-9k]/g, "")
                    .slice(0, 9);

                  const formatted = formatRUT(clean);

                  setValue("rut", formatted, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
              />
              {errors.rut && (
                <FormErrors id="rut-error">{errors.rut.message}</FormErrors>
              )}
            </div>

            {/* EMAIL */}
            <div>
              <FormLabel htmlFor="email">Email</FormLabel>
              <FormInput
                id="email"
                autoComplete="email"
                {...accessibility("email")}
                type="email"
                maxLength={254}
                {...register("email")}
              />
              {errors.email && (
                <FormErrors id="email-error">{errors.email.message}</FormErrors>
              )}
            </div>

            {/* TELÉFONO */}
            <div>
              <FormLabel htmlFor="phone">Teléfono</FormLabel>
              <FormInput
                id="phone"
                readOnly={usingSavedAddress}
                autoComplete="tel"
                {...accessibility("phone")}
                type="tel"
                maxLength={20}
                {...register("phone")}
              />
              {errors.phone && (
                <FormErrors id="phone-error">{errors.phone.message}</FormErrors>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DIRECCIÓN */}
      <div
        hidden={usingSavedAddress}
        className="space-y-4 border-t border-black/10 pt-6"
      >
        <h2 className="text-xl font-semibold">Dirección de envío</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* REGIÓN */}
          <div>
            <FormLabel htmlFor="region">Región</FormLabel>
            <select
              id="region"
              {...accessibility("region")}
              className={selectClass}
              {...register("region", {
                onChange: () =>
                  setValue("commune", "", { shouldValidate: true }),
              })}
            >
              <option value="">Selecciona una región</option>
              {chileRegions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>

            {errors.region && (
              <FormErrors id="region-error">{errors.region.message}</FormErrors>
            )}
          </div>

          {/* COMUNA */}
          <div>
            <FormLabel htmlFor="commune">Comuna</FormLabel>
            <select
              id="commune"
              {...accessibility("commune")}
              className={selectClass}
              {...register("commune")}
              value={watch("commune") ?? ""}
              disabled={!selectedRegion}
            >
              <option value="">Selecciona una comuna</option>
              {communes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            {errors.commune && (
              <FormErrors id="commune-error">
                {errors.commune.message}
              </FormErrors>
            )}
          </div>
        </div>

        {/* CALLE / NÚMERO */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FormLabel htmlFor="street">Calle</FormLabel>
            <FormInput
              id="street"
              {...accessibility("street")}
              maxLength={160}
              {...register("street")}
            />
            {errors.street && (
              <FormErrors id="street-error">{errors.street.message}</FormErrors>
            )}
          </div>

          <div>
            <FormLabel htmlFor="number">Número</FormLabel>
            <FormInput
              id="number"
              {...accessibility("number")}
              maxLength={20}
              {...register("number")}
            />
            {errors.number && (
              <FormErrors id="number-error">{errors.number.message}</FormErrors>
            )}
          </div>
        </div>

        {/* APARTAMENTO */}
        <div>
          <FormLabel htmlFor="apartment">Depto. u oficina (opcional)</FormLabel>
          <FormInput
            id="apartment"
            {...accessibility("apartment")}
            maxLength={60}
            {...register("apartment")}
          />
          {errors.apartment && (
            <FormErrors id="apartment-error">
              {errors.apartment.message}
            </FormErrors>
          )}
        </div>
      </div>
    </div>
  );
}

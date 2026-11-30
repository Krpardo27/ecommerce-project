"use client";

import { useFormContext } from "react-hook-form";
<<<<<<< HEAD
import { useStore } from "@/src/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormInput, FormLabel} from "@/src/shared/components/forms";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import { CheckoutInput } from "../../auth/schemas/authSchema";
import { chileRegions } from "@/src/data/chile";
import FormSearchSelect from "@/src/shared/components/forms/FormSearchSelect";
import { formatRUT} from "@/src/utils/formatRUT";
=======
import { FormInput, FormLabel } from "@/src/shared/components/forms";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import type { CheckoutInput } from "../schema";
import { chileRegions } from "@/src/data/chile";
import { formatRUT } from "@/src/utils/formatRUT";
>>>>>>> origin/23-nov

export default function CheckoutDetailsForm() {
  const {
    register,
    watch,
    setValue,
<<<<<<< HEAD
    formState: { errors, isValid, isDirty },
  } = useFormContext<CheckoutInput>();

  const cart = useStore((state) => state.cart);
  const router = useRouter();

  const selectedRegion = watch("region");
=======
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
>>>>>>> origin/23-nov
  const rutField = register("rut");

  const communes =
    chileRegions.find((r) => r.code === selectedRegion)?.communes ?? [];

<<<<<<< HEAD
  const communeOptions = communes.map((c) => ({
    label: c,
    value: c,
  }));

  console.log({
    isValid,
    isDirty,
    errors,
    values: watch(),
  });

  useEffect(() => {
    if (cart.length === 0) {
      router.push("/cart");
    }
  }, [cart, router]);

  return (
    <div className="space-y-6 bg-white rounded-md shadow-md p-5">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-black">Contacto</h3>
=======
  const selectClass =
    "w-full border border-black/20 rounded-xl px-4 py-3 text-sm";

  return (
    <div className="min-w-0 space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Datos de contacto</h2>
>>>>>>> origin/23-nov
        {/* RECEPTOR */}
        <div className="space-y-4 ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
            <div>
<<<<<<< HEAD
              <FormLabel>Nombre</FormLabel>
              <FormInput {...register("receiverName")} />
              {errors.receiverName && (
                <FormErrors>{errors.receiverName.message}</FormErrors>
=======
              <FormLabel htmlFor="receiverName">Nombre</FormLabel>
              <FormInput
                id="receiverName"
                autoComplete="given-name"
                {...accessibility("receiverName")}
                maxLength={100}
                {...register("receiverName")}
              />
              {errors.receiverName && (
                <FormErrors id="receiverName-error">
                  {errors.receiverName.message}
                </FormErrors>
>>>>>>> origin/23-nov
              )}
            </div>

            <div>
<<<<<<< HEAD
              <FormLabel>Apellido</FormLabel>
              <FormInput {...register("receiverLastName")} />
              {errors.receiverLastName && (
                <FormErrors>{errors.receiverLastName.message}</FormErrors>
=======
              <FormLabel htmlFor="receiverLastName">Apellido</FormLabel>
              <FormInput
                id="receiverLastName"
                autoComplete="family-name"
                {...accessibility("receiverLastName")}
                maxLength={100}
                {...register("receiverLastName")}
              />
              {errors.receiverLastName && (
                <FormErrors id="receiverLastName-error">
                  {errors.receiverLastName.message}
                </FormErrors>
>>>>>>> origin/23-nov
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* RUT */}
            <div>
<<<<<<< HEAD
              <FormLabel>RUT</FormLabel>
              <FormInput
=======
              <FormLabel htmlFor="rut">RUT</FormLabel>
              <FormInput
                id="rut"
                {...accessibility("rut")}
>>>>>>> origin/23-nov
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
<<<<<<< HEAD
              {errors.rut && <FormErrors>{errors.rut.message}</FormErrors>}
=======
              {errors.rut && (
                <FormErrors id="rut-error">{errors.rut.message}</FormErrors>
              )}
>>>>>>> origin/23-nov
            </div>

            {/* EMAIL */}
            <div>
<<<<<<< HEAD
              <FormLabel>Email</FormLabel>
              <FormInput {...register("email")} />
              {errors.email && <FormErrors>{errors.email.message}</FormErrors>}
=======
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
>>>>>>> origin/23-nov
            </div>

            {/* TELÉFONO */}
            <div>
<<<<<<< HEAD
              <FormLabel>Teléfono</FormLabel>
              <FormInput {...register("phone")} />
              {errors.phone && <FormErrors>{errors.phone.message}</FormErrors>}
=======
              <FormLabel htmlFor="phone">Teléfono</FormLabel>
              <FormInput
                id="phone"
                autoComplete="tel"
                {...accessibility("phone")}
                type="tel"
                maxLength={20}
                {...register("phone")}
              />
              {errors.phone && (
                <FormErrors id="phone-error">{errors.phone.message}</FormErrors>
              )}
>>>>>>> origin/23-nov
            </div>
          </div>
        </div>
      </div>

      {/* DIVIDER */}
      <div className="border-t border-black/10 pt-4" />

      {/* DIRECCIÓN */}
      <div className="space-y-4">
<<<<<<< HEAD
        <h3 className="text-sm font-semibold text-black">Dirección de envío</h3>
=======
        <h2 className="text-xl font-semibold">Dirección de envío</h2>
>>>>>>> origin/23-nov

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* REGIÓN */}
          <div>
<<<<<<< HEAD
            <FormLabel>Región</FormLabel>

            <FormSearchSelect
              options={chileRegions.map((r) => ({
                label: r.name,
                value: r.code,
              }))}
              value={watch("region")}
              onChange={(val) =>
                setValue("region", val, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              placeholder="Selecciona una región"
            />

            {errors.region && <FormErrors>{errors.region.message}</FormErrors>}
=======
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
>>>>>>> origin/23-nov
          </div>

          {/* COMUNA */}
          <div>
<<<<<<< HEAD
            <FormLabel>Comuna</FormLabel>

            <FormSearchSelect
              options={communeOptions}
              value={watch("commune")}
              onChange={(val) =>
                setValue("commune", val, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              placeholder="Selecciona una comuna"
              disabled={!selectedRegion}
            />

            {errors.commune && <FormErrors>{errors.commune.message}</FormErrors>}
=======
            <FormLabel htmlFor="commune">Comuna</FormLabel>
            <select
              id="commune"
              {...accessibility("commune")}
              className={selectClass}
              {...register("commune")}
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
>>>>>>> origin/23-nov
          </div>
        </div>

        {/* CALLE / NÚMERO */}
        <div className="grid grid-cols-2 gap-4">
          <div>
<<<<<<< HEAD
            <FormLabel>Calle</FormLabel>
            <FormInput {...register("street")} />
            {errors.street && <FormErrors>{errors.street.message}</FormErrors>}
          </div>

          <div>
            <FormLabel>Número</FormLabel>
            <FormInput {...register("number")} />
            {errors.number && <FormErrors>{errors.number.message}</FormErrors>}
=======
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
>>>>>>> origin/23-nov
          </div>
        </div>

        {/* APARTAMENTO */}
        <div>
<<<<<<< HEAD
          <FormLabel>Depto / Oficina</FormLabel>
          <FormInput {...register("apartment")} />
=======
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
>>>>>>> origin/23-nov
        </div>
      </div>
    </div>
  );
}

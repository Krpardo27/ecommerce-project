"use client";

import { useEffect, useId, useState } from "react";
import { FormInput, FormLabel } from "@/src/shared/components/forms";
import type { AddressSuggestion } from "../suggestions";

type SearchResult = {
  query: string;
  suggestions: AddressSuggestion[];
  error?: string;
};

export default function AddressSearch({
  onPick,
}: {
  onPick: (suggestion: AddressSuggestion) => void;
}) {
  const id = useId();
  const [input, setInput] = useState("");
  const [result, setResult] = useState<SearchResult>();
  const query = input.trim();
  const current = result?.query === query ? result : undefined;

  useEffect(() => {
    if (query.length < 4) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/addresses/suggestions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });
        const payload = await response.json();
        if (!controller.signal.aborted) {
          setResult(
            response.ok
              ? { query, suggestions: payload.suggestions }
              : { query, suggestions: [], error: payload.error },
          );
        }
      } catch {
        if (!controller.signal.aborted)
          setResult({
            query,
            suggestions: [],
            error:
              "La búsqueda no está disponible. Completa los datos manualmente.",
          });
      }
    }, 500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="rounded-xl bg-zinc-50 p-3">
      <FormLabel htmlFor={id}>Buscar dirección en Chile (opcional)</FormLabel>
      <FormInput
        id={id}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Calle, número y comuna"
        maxLength={160}
        autoComplete="off"
        aria-describedby={`${id}-provider ${id}-status`}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
      />
      <p
        id={`${id}-status`}
        role="status"
        className="mt-2 text-sm text-zinc-600"
      >
        {query.length < 4
          ? "Escribe al menos 4 caracteres o completa el formulario manualmente."
          : (current?.error ??
            (!current
              ? "Buscando direcciones…"
              : current.suggestions.length
                ? `${current.suggestions.length} sugerencia(s).`
                : "No hay sugerencias. Puedes escribir la dirección manualmente."))}
      </p>
      {current && current.suggestions.length > 0 && (
        <ul
          aria-label="Sugerencias de dirección"
          className="mt-2 divide-y rounded-lg border border-zinc-200 bg-white"
        >
          {current.suggestions.map((suggestion, index) => (
            <li key={`${suggestion.label}-${index}`}>
              <button
                type="button"
                className="min-h-11 w-full px-3 py-2 text-left text-sm hover:bg-zinc-100"
                onClick={() => {
                  onPick(suggestion);
                  setInput("");
                  setResult(undefined);
                }}
              >
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

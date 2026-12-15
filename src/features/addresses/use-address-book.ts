"use client";

import { useEffect, useState } from "react";
import { AddressRequestError, addressError, loadAddresses } from "./client";
import type { SavedAddress } from "./schema";

type Book = { status: "loading" } | { status: "guest" } |
{ status: "ready"; addresses: SavedAddress[] } |
{ status: "error"; message: string };

export function useAddressBook() {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<{ request: number; book: Book }>();

  useEffect(() => {
    const controller = new AbortController();
    loadAddresses(controller.signal).then(
      ({ addresses }) => {
        if (!controller.signal.aborted) setResult({ request, book: { status: "ready", addresses } });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setResult({
          request, book:
            error instanceof AddressRequestError && error.status === 401
              ? { status: "guest" }
              : { status: "error", message: addressError(error) },
        });
      },
    );
    return () => controller.abort();
  }, [request]);

  const book: Book = result?.request === request ? result.book : { status: "loading" };
  return { book, reload: () => setRequest((current) => current + 1) };
}

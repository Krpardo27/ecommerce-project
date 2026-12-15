import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import CheckoutContainer from "../components/CheckoutContainer";

const { submit } = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock("../use-checkout", () => ({
  useCheckout: () => ({ submit, pending: "", error: "", receipt: "" }),
}));
vi.mock("@/src/store", () => {
  const store = {
    hydrated: true,
    cart: [
      { id: 1, price: 300, quantity: 1, name: "Producto", image: "/test.png" },
    ],
  };
  return {
    useStore: (selector: (value: typeof store) => unknown) => selector(store),
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test("selecciona la predeterminada y envía la dirección elegida al confirmar", async () => {
  const delivery = {
    receiverName: "Ana",
    receiverLastName: "Rojas",
    phone: "912345678",
    number: "10",
    city: "Santiago",
    region: "RM",
    commune: "Santiago",
  };
  const home = {
    ...delivery,
    id: "0a71b53d-26cb-44cd-88d6-2187549aceb6",
    alias: "Casa",
    street: "Avenida Prueba",
    isDefault: true,
  };
  const work = {
    ...delivery,
    id: "68c98e74-641b-49cd-917a-2b513cd28b83",
    alias: "Trabajo",
    street: "Otra calle",
    number: "12",
    isDefault: false,
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ addresses: [home, work] })),
  );
  render(<CheckoutContainer />);

  const select = await screen.findByRole<HTMLSelectElement>("combobox", {
    name: "Dirección de entrega",
  });
  await waitFor(() => expect(select.value).toBe(home.id));
  fireEvent.change(select, { target: { value: work.id } });
  expect(
    screen.getByText("Enviar a Otra calle 12, Santiago, Santiago."),
  ).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ana@example.invalid" },
  });
  fireEvent.change(screen.getByLabelText("RUT"), {
    target: { value: "123456785" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));

  await waitFor(() => expect(submit).toHaveBeenCalledOnce());
  expect(submit).toHaveBeenLastCalledWith(
    expect.objectContaining({
      savedAddressId: work.id,
      street: work.street,
      number: work.number,
      receiverName: work.receiverName,
    }),
  );

  fireEvent.change(select, { target: { value: "" } });
  expect(screen.getByLabelText<HTMLInputElement>("Calle").value).toBe(
    work.street,
  );
  expect(
    screen.getByLabelText<HTMLInputElement>("Nombre", { exact: true }).readOnly,
  ).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
  expect(submit).toHaveBeenLastCalledWith(
    expect.objectContaining({ savedAddressId: undefined }),
  );
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/types";
import { addItem, selectCartCount } from "./cartSlice";
import { loadCart } from "./cartStorage";
import { useAppDispatch, useAppSelector } from "./hooks";
import { StoreProvider } from "./StoreProvider";

const STORAGE_KEY = "market:cart";
const arroz: Product = { id: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, imageUrl: null };

/** Minimal screen: a button that adds rice and the number of units in the cart. */
function CartProbe() {
  const dispatch = useAppDispatch();
  const count = useAppSelector(selectCartCount);
  return (
    <>
      <button onClick={() => dispatch(addItem({ product: arroz, quantity: 2 }))}>Adicionar</button>
      <output aria-label="Itens no carrinho">{count}</output>
    </>
  );
}

const renderApp = () =>
  render(
    <StoreProvider>
      <CartProbe />
    </StoreProvider>,
  );

describe("carrinho depois de recarregar a página", () => {
  it("volta com os mesmos itens", async () => {
    const firstVisit = renderApp();
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByLabelText("Itens no carrinho")).toHaveTextContent("2");

    // Recarregar = desmontar a aplicação e montar de novo, com o mesmo localStorage.
    firstVisit.unmount();
    renderApp();

    expect(screen.getByLabelText("Itens no carrinho")).toHaveTextContent("2");
  });

  it("começa vazio quando não há nada salvo", () => {
    renderApp();

    expect(screen.getByLabelText("Itens no carrinho")).toHaveTextContent("0");
  });
});

describe("loadCart", () => {
  const save = (value: string) => window.localStorage.setItem(STORAGE_KEY, value);

  it("ignora conteúdo que não é JSON", () => {
    save("{carrinho quebrado");

    expect(loadCart()).toEqual([]);
  });

  it("descarta itens com dados inválidos e mantém os válidos", () => {
    save(
      JSON.stringify([
        { productId: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, quantity: 1, imageUrl: null },
        { productId: 2, name: "Café", priceCents: 18.9, stock: 3, quantity: 1 },
        { productId: 3, name: "Leite", priceCents: 549, stock: 3, quantity: 0 },
        "texto solto",
      ]),
    );

    expect(loadCart().map((item) => item.productId)).toEqual([1]);
  });

  it("aceita carrinho salvo antes de existirem fotos (sem imageUrl)", () => {
    save(JSON.stringify([{ productId: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, quantity: 1 }]));

    expect(loadCart()).toEqual([
      { productId: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, quantity: 1, imageUrl: null },
    ]);
  });
});

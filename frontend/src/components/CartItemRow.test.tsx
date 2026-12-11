import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/types";
import { addItem } from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";
import { makeStore } from "@/store/store";
import { CartItemRow } from "./CartItemRow";
import { QuantitySelector } from "./QuantitySelector";

const arroz: Product = { id: 1, name: "Arroz 5kg", priceCents: 2990, stock: 3, imageUrl: null };

/** The cart line of the rice, read from the store like the real cart does. */
function RiceLine() {
  const item = useAppSelector((state) => state.cart.items[arroz.id]);
  return item ? (
    <ul>
      <CartItemRow item={item} />
    </ul>
  ) : (
    <p>Carrinho vazio</p>
  );
}

function renderCartWith(quantity: number) {
  const store = makeStore();
  store.dispatch(addItem({ product: arroz, quantity }));
  render(
    <Provider store={store}>
      <RiceLine />
    </Provider>,
  );
  return store;
}

const quantity = () => screen.getByLabelText("Quantidade de Arroz 5kg");
// The stepper's "−" (the × at the top of the row has the same accessible name at 1).
const minusButton = () => screen.getByText("−").closest("button") as HTMLButtonElement;

describe("linha do carrinho", () => {
  it('"−" diminui a quantidade e, em 1, remove o item', async () => {
    const store = renderCartWith(2);

    await userEvent.click(minusButton());
    expect(quantity()).toHaveTextContent("1");
    expect(minusButton()).toHaveAccessibleName("Remover Arroz 5kg do carrinho");

    await userEvent.click(minusButton());
    expect(screen.getByText("Carrinho vazio")).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual({});
  });

  it('"+" para no estoque disponível', async () => {
    renderCartWith(2);
    const plus = screen.getByRole("button", { name: "Aumentar quantidade de Arroz 5kg" });

    await userEvent.click(plus);
    expect(quantity()).toHaveTextContent("3");
    expect(plus).toBeDisabled();
  });

  it("mostra subtotal e preço unitário em reais", () => {
    renderCartWith(2);
    const row = screen.getByRole("listitem");

    expect(within(row).getByText("59,80")).toBeInTheDocument();
    expect(within(row).getByText(/2 × R\$\s29,90/)).toBeInTheDocument();
  });
});

describe("seletor de quantidade fora do carrinho", () => {
  it('no card do produto, "−" fica desativado no mínimo em vez de remover', () => {
    const onChange = vi.fn();
    render(<QuantitySelector value={1} max={5} onChange={onChange} label="Arroz 5kg" />);

    expect(
      screen.getByRole("button", { name: "Diminuir quantidade de Arroz 5kg" }),
    ).toBeDisabled();
  });
});

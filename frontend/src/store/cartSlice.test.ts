import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/types";
import {
  addItem,
  cartReducer,
  clearCart,
  hydrateCart,
  removeItem,
  selectCartCount,
  selectCartTotalCents,
  setQuantity,
  syncWithProducts,
  type CartItem,
  type CartState,
} from "./cartSlice";

const arroz: Product = { id: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, imageUrl: null };
const cafe: Product = { id: 2, name: "Café 500g", priceCents: 1890, stock: 3, imageUrl: null };

const empty = (): CartState => cartReducer(undefined, { type: "init" });

/** Cart after adding each [product, quantity] in order. */
function cartWith(...lines: Array<[Product, number]>): CartState {
  return lines.reduce(
    (state, [product, quantity]) => cartReducer(state, addItem({ product, quantity })),
    empty(),
  );
}

describe("addItem", () => {
  it("adiciona o produto com nome, preço e estoque", () => {
    const state = cartWith([arroz, 2]);

    expect(state.items[1]).toEqual({
      productId: 1,
      name: "Arroz 5kg",
      priceCents: 2990,
      stock: 5,
      imageUrl: null,
      quantity: 2,
    });
  });

  it("soma a quantidade quando o produto já está no carrinho", () => {
    expect(cartWith([arroz, 2], [arroz, 1]).items[1].quantity).toBe(3);
  });

  it("nunca passa do estoque", () => {
    expect(cartWith([arroz, 4], [arroz, 4]).items[1].quantity).toBe(5);
  });

  it("ignora produto esgotado e quantidade menor que 1", () => {
    const state = cartWith([{ ...arroz, stock: 0 }, 1], [cafe, 0], [cafe, -2]);

    expect(state.items).toEqual({});
  });
});

describe("setQuantity", () => {
  it("troca a quantidade, sempre entre 1 e o estoque", () => {
    const state = cartWith([arroz, 2]);
    const set = (quantity: number) =>
      cartReducer(state, setQuantity({ productId: 1, quantity })).items[1].quantity;

    expect(set(4)).toBe(4);
    expect(set(99)).toBe(5);
    expect(set(0)).toBe(1);
  });
});

describe("removeItem e clearCart", () => {
  it("remove só o item pedido", () => {
    const state = cartReducer(cartWith([arroz, 1], [cafe, 1]), removeItem(1));

    expect(Object.keys(state.items)).toEqual(["2"]);
  });

  it("esvazia o carrinho", () => {
    expect(cartReducer(cartWith([arroz, 1], [cafe, 1]), clearCart()).items).toEqual({});
  });
});

describe("syncWithProducts", () => {
  it("atualiza preço e estoque com a lista nova e corta a quantidade ao estoque", () => {
    const state = cartReducer(
      cartWith([arroz, 4]),
      syncWithProducts([{ ...arroz, priceCents: 3190, stock: 2 }]),
    );

    expect(state.items[1]).toMatchObject({ priceCents: 3190, stock: 2, quantity: 2 });
  });

  it("tira do carrinho o produto que esgotou ou sumiu da lista", () => {
    const state = cartReducer(
      cartWith([arroz, 1], [cafe, 1]),
      syncWithProducts([{ ...arroz, stock: 0 }]),
    );

    expect(state.items).toEqual({});
  });
});

describe("hydrateCart", () => {
  const saved: CartItem[] = [
    { productId: 1, name: "Arroz 5kg", priceCents: 2990, stock: 5, imageUrl: null, quantity: 9 },
    { productId: 2, name: "Café 500g", priceCents: 1890, stock: 0, imageUrl: null, quantity: 1 },
  ];

  it("restaura o carrinho salvo, sem itens esgotados e sem passar do estoque", () => {
    const state = cartReducer(empty(), hydrateCart(saved));

    expect(state.hydrated).toBe(true);
    expect(Object.keys(state.items)).toEqual(["1"]);
    expect(state.items[1].quantity).toBe(5);
  });
});

describe("total e contagem", () => {
  it("somam em centavos inteiros", () => {
    const cart = { cart: cartWith([arroz, 2], [cafe, 3]) };

    expect(selectCartTotalCents(cart)).toBe(2 * 2990 + 3 * 1890);
    expect(selectCartCount(cart)).toBe(5);
  });

  it("não acumula erro de arredondamento (0,10 + 0,20 = 0,30)", () => {
    const cart = {
      cart: cartWith(
        [{ ...arroz, priceCents: 10 }, 1],
        [{ ...cafe, priceCents: 20 }, 1],
      ),
    };

    expect(selectCartTotalCents(cart)).toBe(30);
  });
});

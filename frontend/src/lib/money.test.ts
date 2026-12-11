import { describe, expect, it } from "vitest";
import { formatAmount, formatCents, parseReaisToCents, splitCents } from "./money";

// formatCents usa espaço não separável: "R$" e o valor nunca ficam em linhas diferentes.
const NBSP = " ";

describe("formatCents", () => {
  it.each([
    [0, "0,00"],
    [5, "0,05"],
    [1990, "19,90"],
    [123450, "1.234,50"],
    [-250, "-2,50"],
  ])("%i centavos viram R$ %s", (cents, amount) => {
    expect(formatCents(cents)).toBe(`R$${NBSP}${amount}`);
  });

  it("separa reais e centavos para a etiqueta de preço", () => {
    expect(splitCents(2990)).toEqual({ sign: "", reais: "29", cents: "90" });
  });
});

describe("parseReaisToCents", () => {
  it.each([
    ["12,90", 1290],
    ["12.90", 1290],
    ["12,9", 1290],
    ["12", 1200],
    ["0,05", 5],
    ["1.234,50", 123450],
    ["R$ 7,99", 799],
    ["999999,99", 99_999_999],
  ])('lê "%s" como %i centavos', (text, cents) => {
    expect(parseReaisToCents(text)).toBe(cents);
  });

  it.each(["", "abc", "-5", "12,999", "1.234", "1,2,3", "1000000"])(
    'recusa "%s"',
    (text) => {
      expect(parseReaisToCents(text)).toBeNull();
    },
  );

  it("lê de volta o que o formulário mostra ao editar", () => {
    for (const cents of [1, 99, 1290, 123450, 99_999_999]) {
      expect(parseReaisToCents(formatAmount(cents))).toBe(cents);
    }
  });
});

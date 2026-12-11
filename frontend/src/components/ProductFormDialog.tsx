"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";
import CloseIcon from "@mui/icons-material/Close";
import { api, getErrorField, getErrorMessage } from "@/lib/api";
import { MAX_PRICE_CENTS, formatAmount, parseReaisToCents } from "@/lib/money";
import { displayText, tokens } from "@/lib/theme";
import type { Product, ProductInput } from "@/lib/types";
import { ErrorNotice } from "./ErrorNotice";
import { FormField } from "./FormField";
import { ImagePicker, checkImageFile } from "./ImagePicker";
import { PriceTag } from "./PriceTag";

const MAX_NAME_LENGTH = 120;
const MAX_STOCK = 1_000_000;

type Field = "name" | "price" | "stock" | "image";
type FieldErrors = Partial<Record<Field, string>>;

interface FormValues {
  name: string;
  price: string;
  stock: string;
}

const FIELD_IDS: Record<Field, string> = {
  name: "product-name",
  price: "product-price",
  stock: "product-stock",
  image: "product-image",
};

/** Maps `details.field` of an API error to the form field it is about. */
const API_FIELDS: Record<string, Field> = {
  name: "name",
  priceCents: "price",
  stock: "stock",
  image: "image",
};

function validate(values: FormValues): { input: ProductInput | null; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = values.name.trim().replace(/\s+/g, " ");
  const priceCents = parseReaisToCents(values.price);
  const stockText = values.stock.trim();
  const stock = /^\d{1,7}$/.test(stockText) ? Number(stockText) : null;

  if (name === "") {
    errors.name = "Informe o nome do produto.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `O nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`;
  }
  if (priceCents === null) {
    errors.price = "Informe o preço em reais, como 12,90.";
  } else if (priceCents < 1 || priceCents > MAX_PRICE_CENTS) {
    errors.price = "O preço deve ficar entre R$ 0,01 e R$ 999.999,99.";
  }
  if (stock === null || stock > MAX_STOCK) {
    errors.stock = "Informe o estoque como número inteiro, de 0 a 1.000.000.";
  }

  if (Object.keys(errors).length > 0 || priceCents === null || stock === null) {
    return { input: null, errors };
  }
  return { input: { name, priceCents, stock }, errors };
}

function focusField(field: Field | undefined) {
  if (field && field !== "image") {
    document.getElementById(FIELD_IDS[field])?.focus();
  }
}

interface ProductFormDialogProps {
  /** Product being edited; null registers a new one. */
  product: Product | null;
  onClose: () => void;
  /** The product reached the database but the photo did not: refresh the list. */
  onPartiallySaved: () => void;
  /** Everything was saved. `created` tells a new product from an edit. */
  onSaved: (product: Product, created: boolean) => void;
}

/**
 * Register / edit form: name, price (typed in reais, sent in cents), stock and photo.
 * Mounted fresh for each opening, so its state always starts from `product`.
 */
export function ProductFormDialog({
  product,
  onClose,
  onPartiallySaved,
  onSaved,
}: ProductFormDialogProps) {
  const fullScreen = useMediaQuery("(max-width:599.95px)");
  const creating = product === null;

  // Set once the product exists, so a retry updates it instead of creating it again.
  const [productId, setProductId] = useState<number | null>(product?.id ?? null);
  const [currentImage, setCurrentImage] = useState<string | null>(product?.imageUrl ?? null);
  const [values, setValues] = useState<FormValues>({
    name: product?.name ?? "",
    price: product ? formatAmount(product.priceCents) : "",
    stock: product ? String(product.stock) : "",
  });
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Free the preview of the chosen file when the dialog goes away.
  const pickedUrl = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (pickedUrl.current) {
        URL.revokeObjectURL(pickedUrl.current);
      }
    },
    [],
  );

  const previewCents = parseReaisToCents(values.price);

  function setValue(field: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handlePick(file: File) {
    const problem = checkImageFile(file);
    if (problem) {
      setErrors((prev) => ({ ...prev, image: problem }));
      return;
    }
    if (pickedUrl.current) {
      URL.revokeObjectURL(pickedUrl.current);
    }
    pickedUrl.current = URL.createObjectURL(file);
    setPicked({ file, url: pickedUrl.current });
    setErrors((prev) => ({ ...prev, image: undefined }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const { input, errors: found } = validate(values);
    if (!input) {
      setErrors((prev) => ({ ...found, image: prev.image }));
      focusField((["name", "price", "stock"] as const).find((field) => found[field]));
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(true);
    let saved: Product | null = null;
    try {
      saved =
        productId === null
          ? await api.createProduct(input)
          : await api.updateProduct(productId, input);
      setProductId(saved.id);
      if (picked) {
        saved = await api.uploadProductImage(saved.id, picked.file);
      }
      onSaved(saved, creating);
    } catch (error) {
      const message = getErrorMessage(error);
      const field = API_FIELDS[getErrorField(error) ?? ""];
      if (saved) {
        // Data saved, photo refused: keep the form open to choose another photo.
        onPartiallySaved();
        setCurrentImage(saved.imageUrl ?? null);
        setErrors(field === "image" ? { image: message } : {});
        if (field === "image") {
          // The API refused the file itself: show the current photo again.
          setPicked(null);
        }
        setFormError(
          `${creating ? "O produto foi cadastrado" : "As alterações foram salvas"}, mas a foto ` +
            `não foi enviada${field === "image" ? "" : `: ${message}`}. Escolha outra foto ou ` +
            "feche para continuar sem ela.",
        );
      } else if (field) {
        setErrors({ [field]: message });
        focusField(field);
      } else {
        setFormError(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      fullScreen={fullScreen}
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
      aria-labelledby="product-form-title"
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: fullScreen ? "none" : 560,
            m: fullScreen ? 0 : 2,
            border: fullScreen ? "none" : `1px solid ${tokens.color.ink}`,
            borderRadius: fullScreen ? 0 : tokens.radius.card,
          },
        },
      }}
    >
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", minHeight: 0, height: "100%" }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            px: 3,
            py: 2,
            borderBottom: `1px solid ${tokens.color.line}`,
          }}
        >
          <Box
            component="h2"
            id="product-form-title"
            sx={{ ...displayText, m: 0, fontSize: 24, lineHeight: 1 }}
          >
            {productId === null ? "Novo produto" : "Editar produto"}
          </Box>
          <IconButton onClick={onClose} disabled={submitting} aria-label="Fechar" size="small">
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: 3,
            py: 2.5,
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
          }}
        >
          {formError && <ErrorNotice>{formError}</ErrorNotice>}

          <ImagePicker
            id={FIELD_IDS.image}
            previewPath={picked?.url ?? currentImage}
            productName={values.name.trim()}
            onPick={handlePick}
            error={errors.image}
          />

          <FormField
            id={FIELD_IDS.name}
            label="Nome"
            value={values.name}
            onChange={(value) => setValue("name", value)}
            error={errors.name}
            hint="Como aparece na loja, com a medida: Arroz 5kg."
            maxLength={MAX_NAME_LENGTH}
            autoFocus
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2.5,
              alignItems: "start",
            }}
          >
            <FormField
              id={FIELD_IDS.price}
              label="Preço"
              prefix="R$"
              inputMode="decimal"
              placeholder="0,00"
              value={values.price}
              onChange={(value) => setValue("price", value)}
              error={errors.price}
              maxLength={12}
              aside={
                // Same tag as the shop card, so the price is checked as it will look.
                previewCents !== null && previewCents > 0 ? (
                  <Box aria-hidden="true" sx={{ flexShrink: 0, display: "flex" }}>
                    <PriceTag cents={previewCents} />
                  </Box>
                ) : null
              }
            />
            <FormField
              id={FIELD_IDS.stock}
              label="Estoque"
              inputMode="numeric"
              placeholder="0"
              value={values.stock}
              onChange={(value) => setValue("stock", value)}
              error={errors.stock}
              hint="Unidades disponíveis para venda."
              maxLength={7}
            />
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
            px: 3,
            py: 2,
            borderTop: `1px solid ${tokens.color.line}`,
          }}
        >
          <Button
            variant="text"
            onClick={onClose}
            disabled={submitting}
            sx={{ height: 40, px: 2, color: tokens.color.ink }}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting} sx={{ height: 40, px: 2.5 }}>
            {submitting ? "Salvando…" : productId === null ? "Cadastrar produto" : "Salvar alterações"}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}

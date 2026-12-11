"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import { api, getErrorMessage } from "@/lib/api";
import { formatCents } from "@/lib/money";
import { tokens, visuallyHidden } from "@/lib/theme";
import type { Product } from "@/lib/types";
import { selectCartHydrated, syncWithProducts } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectStockVersion } from "@/store/uiSlice";
import { LoadError } from "./ErrorNotice";
import { NoticeSnackbar } from "./NoticeSnackbar";
import { PageHeader } from "./PageHeader";
import { ProductFormDialog } from "./ProductFormDialog";
import { ProductImage } from "./ProductImage";

/** Below this width the price and stock columns fold under the product name. */
const NARROW = "@media (max-width: 599.95px)";

function stockLabel(stock: number): string {
  return stock === 0
    ? "Em falta"
    : `${stock.toLocaleString("pt-BR")} em estoque`;
}

/** Admin screen: every product, with buttons to register a new one or edit. */
export function AdminProducts() {
  const dispatch = useAppDispatch();
  const cartHydrated = useAppSelector(selectCartHydrated);
  const stockVersion = useAppSelector(selectStockVersion);

  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // `undefined` = form closed; `null` = registering a new product.
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProducts = useCallback(
    () =>
      api.getProducts().then(
        (data) => {
          setProducts(data);
          setLoadError(null);
        },
        (error: unknown) => setLoadError(getErrorMessage(error)),
      ),
    [],
  );

  // Reloads on first render and after a purchase made from the cart drawer.
  useEffect(() => {
    void loadProducts();
  }, [loadProducts, stockVersion]);

  // A new price or stock must reach the cart too (the list here is always complete).
  useEffect(() => {
    if (products && cartHydrated) {
      dispatch(syncWithProducts(products));
    }
  }, [products, cartHydrated, dispatch]);

  function handleSaved(product: Product, created: boolean) {
    setEditing(undefined);
    setNotice(
      `${created ? "Produto cadastrado" : "Alterações salvas"} · ${product.name}`,
    );
    void loadProducts();
  }

  const count = products?.length ?? 0;

  return (
    <>
      <PageHeader
        title="Gerenciar produtos"
        meta={
          products
            ? `${count} ${count === 1 ? "produto" : "produtos"}`
            : undefined
        }
        action={
          <Button
            startIcon={<AddIcon />}
            onClick={() => setEditing(null)}
            sx={{ height: 36, px: 2 }}
          >
            Novo produto
          </Button>
        }
      />

      {loadError && !products ? (
        <LoadError message={loadError} onRetry={() => void loadProducts()} />
      ) : !products ? (
        <ProductTableSkeleton />
      ) : products.length === 0 ? (
        <EmptyCatalog onCreate={() => setEditing(null)} />
      ) : (
        <ProductTable products={products} onEdit={setEditing} />
      )}

      {editing !== undefined && (
        <ProductFormDialog
          key={editing?.id ?? "new"}
          product={editing}
          onClose={() => setEditing(undefined)}
          onPartiallySaved={() => void loadProducts()}
          onSaved={handleSaved}
        />
      )}

      <NoticeSnackbar
        message={notice}
        open={notice !== null}
        onClose={() => setNotice(null)}
      />
    </>
  );
}

const cellSx = {
  py: 1.25,
  px: 1.5,
  borderBottom: `1px solid ${tokens.color.line}`,
  verticalAlign: "middle",
  textAlign: "left",
} as const;

const numberCellSx = {
  ...cellSx,
  textAlign: "right",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
  [NARROW]: { display: "none" },
} as const;

const headCellSx = {
  ...cellSx,
  py: 1,
  fontSize: 12,
  fontWeight: 600,
  color: tokens.color.muted,
  borderBottomColor: tokens.color.ink,
} as const;

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
}

function ProductTable({ products, onEdit }: ProductTableProps) {
  return (
    <Box
      component="table"
      sx={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: 15,
        "& td:first-of-type, & th:first-of-type": { pl: 0 },
        "& td:last-of-type, & th:last-of-type": { pr: 0 },
      }}
    >
      <Box component="caption" sx={visuallyHidden}>
        Produtos cadastrados
      </Box>
      <thead>
        <tr>
          <Box component="th" scope="col" sx={headCellSx}>
            Produto
          </Box>
          <Box
            component="th"
            scope="col"
            sx={{ ...headCellSx, ...numberCellSx, py: 1 }}
          >
            Preço
          </Box>
          <Box
            component="th"
            scope="col"
            sx={{ ...headCellSx, ...numberCellSx, py: 1 }}
          >
            Estoque
          </Box>
          <Box component="th" scope="col" sx={headCellSx}>
            <Box component="span" sx={visuallyHidden}>
              Ações
            </Box>
          </Box>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id}>
            <Box component="td" sx={cellSx}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  minWidth: 0,
                }}
              >
                <ProductImage
                  path={product.imageUrl}
                  alt=""
                  width={56}
                  height={42}
                  iconSize={18}
                  sx={{ flexShrink: 0, width: 56, height: 42 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    component="span"
                    sx={{ display: "block", fontWeight: 600, lineHeight: 1.3 }}
                  >
                    {product.name}
                  </Box>
                  {/* On narrow screens the price and stock columns fold in here. */}
                  <Box
                    component="span"
                    sx={{
                      display: "none",
                      mt: 0.25,
                      fontSize: 13,
                      color: tokens.color.muted,
                      [NARROW]: { display: "block" },
                    }}
                  >
                    {formatCents(product.priceCents)} ·{" "}
                    <Box
                      component="span"
                      sx={{
                        color:
                          product.stock === 0 ? tokens.color.danger : "inherit",
                      }}
                    >
                      {stockLabel(product.stock)}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box component="td" sx={numberCellSx}>
              {formatCents(product.priceCents)}
            </Box>
            <Box
              component="td"
              sx={{
                ...numberCellSx,
                color: product.stock === 0 ? tokens.color.danger : "inherit",
                fontWeight: product.stock === 0 ? 600 : 400,
              }}
            >
              {product.stock === 0
                ? "Em falta"
                : product.stock.toLocaleString("pt-BR")}
            </Box>
            <Box
              component="td"
              sx={{ ...cellSx, width: "1%", textAlign: "right" }}
            >
              <Button
                variant="outlined"
                onClick={() => onEdit(product)}
                aria-label={`Editar ${product.name}`}
                sx={{ height: 32, px: 1.5, fontSize: 14 }}
              >
                Editar
              </Button>
            </Box>
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

function ProductTableSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Carregando produtos">
      {[0, 1, 2, 3].map((row) => (
        <Box
          key={row}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            py: 1.25,
            borderBottom: `1px solid ${tokens.color.line}`,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 42,
              bgcolor: tokens.color.photo,
              borderRadius: tokens.radius.control,
            }}
          />
          <Box
            sx={{
              width: "40%",
              height: 14,
              bgcolor: tokens.color.photo,
              borderRadius: tokens.radius.tag,
            }}
          />
        </Box>
      ))}
    </Box>
  );
}

function EmptyCatalog({ onCreate }: { onCreate: () => void }) {
  return (
    <Box
      sx={{
        py: 5,
        px: 3,
        border: `1px dashed ${tokens.color.dashed}`,
        borderRadius: tokens.radius.card,
        textAlign: "center",
      }}
    >
      <Box component="p" sx={{ m: 0, fontSize: 16, fontWeight: 600 }}>
        Nenhum produto cadastrado
      </Box>
      <Box
        component="p"
        sx={{ m: 0, mt: 0.5, mb: 2, fontSize: 14, color: tokens.color.muted }}
      >
        Cadastre o primeiro para ele aparecer na loja.
      </Box>
      <Button onClick={onCreate} sx={{ px: 2.5, height: 36 }}>
        Cadastrar produto
      </Button>
    </Box>
  );
}

import { Op, UniqueConstraintError, col, fn, where, type WhereOptions } from 'sequelize';
import {
  ProductNameTakenError,
  ProductNotFoundError,
  ValidationError,
} from '../errors/AppError';
import { Product } from '../models';
import {
  detectImageType,
  removeUploadedImage,
  saveProductImage,
} from '../uploads/productImages';
import type { ProductInput } from '../validation/productValidation';

export type ProductResponse = {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
  /** Caminho da foto relativo à API (ex.: /images/products/arroz.jpg), ou null. */
  imageUrl: string | null;
};

function toProductResponse(product: Product): ProductResponse {
  return {
    id: product.id,
    name: product.name,
    priceCents: product.priceCents,
    stock: product.stock,
    imageUrl: product.imageUrl ?? null,
  };
}

// % e _ são curingas no LIKE: escapados para serem buscados como texto comum.
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Nome contém o texto, sem diferenciar maiúsculas nem acentos. */
function nameContains(search: string): WhereOptions<Product> {
  return where(fn('unaccent', col('name')), {
    [Op.iLike]: fn('unaccent', `%${escapeLike(search)}%`),
  });
}

/** Lista os produtos em ordem de nome; com `search`, só os que contêm o texto no nome. */
export async function listProducts(search?: string): Promise<ProductResponse[]> {
  const products = await Product.findAll({
    where: search ? nameContains(search) : undefined,
    order: [['name', 'ASC'], ['id', 'ASC']],
  });
  return products.map(toProductResponse);
}

/**
 * O índice único do banco (lower(name)) recusou o nome: vira um 409 que cita o produto
 * que já existe, com a grafia dele ("Café 500g", não o "café 500G" digitado).
 */
async function nameTakenOr(err: unknown, name: string): Promise<unknown> {
  if (!(err instanceof UniqueConstraintError)) return err;
  const existing = await Product.findOne({
    where: where(fn('lower', col('name')), fn('lower', name)),
  });
  return new ProductNameTakenError(existing?.name ?? name);
}

async function findProductOrFail(id: number): Promise<Product> {
  const product = await Product.findByPk(id);
  if (!product) throw new ProductNotFoundError([id]);
  return product;
}

/** Cadastra um produto (ainda sem foto). */
export async function createProduct(input: ProductInput): Promise<ProductResponse> {
  try {
    return toProductResponse(await Product.create(input));
  } catch (err) {
    throw await nameTakenOr(err, input.name);
  }
}

/** Substitui nome, preço e estoque de um produto existente. */
export async function updateProduct(id: number, input: ProductInput): Promise<ProductResponse> {
  const product = await findProductOrFail(id);
  try {
    await product.update(input);
  } catch (err) {
    throw await nameTakenOr(err, input.name);
  }
  return toProductResponse(product);
}

/** Troca a foto do produto: grava o arquivo novo e apaga o anterior, se tiver sido enviado. */
export async function setProductImage(
  id: number,
  data: Buffer | undefined,
): Promise<ProductResponse> {
  if (!data) {
    throw new ValidationError('Envie a foto no campo "image" (multipart/form-data)', {
      field: 'image',
    });
  }
  const type = detectImageType(data);
  if (!type) {
    throw new ValidationError('A foto deve ser um arquivo JPG, PNG ou WebP', { field: 'image' });
  }

  const product = await findProductOrFail(id);
  const previousUrl = product.imageUrl;
  const newUrl = await saveProductImage(data, type);
  try {
    await product.update({ imageUrl: newUrl });
  } catch (err) {
    await removeUploadedImage(newUrl);
    throw err;
  }

  // A foto antiga já não é usada; se não der para apagar, só fica um arquivo sobrando.
  await removeUploadedImage(previousUrl).catch((err: unknown) => console.error(err));
  return toProductResponse(product);
}

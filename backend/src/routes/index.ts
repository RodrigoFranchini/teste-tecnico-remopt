import { Router } from 'express';
import { createOrder, listOrders } from '../services/orderService';
import {
  createProduct,
  listProducts,
  setProductImage,
  updateProduct,
} from '../services/productService';
import { receiveImage } from '../uploads/productImages';
import { parseCreateOrderInput } from '../validation/orderValidation';
import {
  parseProductId,
  parseProductInput,
  parseProductSearch,
} from '../validation/productValidation';

// Express 5 encaminha ao middleware de erro as rejeições dos handlers async.
export const router = Router();

// GET /health: diz se a API está no ar. Responde { status: 'ok' }.
router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// GET /products: lista os produtos (nome, preço em centavos, estoque e foto), em ordem de nome.
// Com ?search=texto, só os que têm o texto no nome (sem diferenciar maiúsculas nem acentos).
router.get('/products', async (req, res) => {
  res.json(await listProducts(parseProductSearch(req.query.search)));
});

// POST /products: cadastra um produto com { name, priceCents, stock } e responde 201.
// Erros: 400 dados inválidos, 409 já existe produto com esse nome.
router.post('/products', async (req, res) => {
  res.status(201).json(await createProduct(parseProductInput(req.body)));
});

// PUT /products/:id: substitui nome, preço e estoque do produto.
// Erros: 400 dados inválidos, 404 produto inexistente, 409 nome já usado por outro.
router.put('/products/:id', async (req, res) => {
  const id = parseProductId(req.params.id);
  res.json(await updateProduct(id, parseProductInput(req.body)));
});

// PUT /products/:id/image: troca a foto (multipart, campo "image"; JPG, PNG ou WebP até 2 MB).
// Erros: 400 arquivo ausente, grande demais ou de outro formato, 404 produto inexistente.
router.put('/products/:id/image', receiveImage, async (req, res) => {
  const id = parseProductId(req.params.id);
  res.json(await setProductImage(id, req.file?.buffer));
});

// POST /orders: finaliza uma compra. Valida o corpo, cria o pedido numa transação
// (tudo ou nada), baixa o estoque e responde 201 com o pedido criado.
// Erros: 400 dados inválidos, 404 produto inexistente, 409 estoque insuficiente.
router.post('/orders', async (req, res) => {
  const input = parseCreateOrderInput(req.body);
  res.status(201).json(await createOrder(input));
});

// GET /orders: histórico de compras, da mais recente para a mais antiga, com os itens.
router.get('/orders', async (_req, res) => {
  res.json(await listOrders());
});

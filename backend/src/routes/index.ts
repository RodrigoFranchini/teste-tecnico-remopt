import { Router } from 'express';
import { createOrder, listOrders } from '../services/orderService';
import { listProducts } from '../services/productService';
import { parseCreateOrderInput } from '../validation/orderValidation';

// Express 5 encaminha ao middleware de erro as rejeições dos handlers async.
export const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.get('/products', async (_req, res) => {
  res.json(await listProducts());
});

router.post('/orders', async (req, res) => {
  const input = parseCreateOrderInput(req.body);
  res.status(201).json(await createOrder(input));
});

router.get('/orders', async (_req, res) => {
  res.json(await listOrders());
});

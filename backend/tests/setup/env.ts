// Roda antes de qualquer import dos testes: por padrão usa o banco de testes,
// nunca o banco principal. No Docker, as variáveis já vêm do compose.
process.env.DB_NAME = process.env.DB_NAME || 'market_test';

export {};

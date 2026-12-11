import os from 'node:os';
import path from 'node:path';

// Roda antes de qualquer import dos testes: por padrão usa o banco de testes,
// nunca o banco principal. No Docker, as variáveis já vêm do compose.
process.env.DB_NAME = process.env.DB_NAME || 'market_test';

// Fotos enviadas nos testes vão para uma pasta temporária, nunca para backend/uploads.
process.env.UPLOAD_DIR = path.join(os.tmpdir(), `market-test-uploads-${process.pid}`);


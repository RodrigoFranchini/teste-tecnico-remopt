import path from 'node:path';

function readString(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value === '' ? fallback : value;
}

function readPort(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;

  const port = Number(raw);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Variável de ambiente ${name} inválida: "${raw}"`);
  }
  return port;
}

// Os padrões apontam para o Postgres do docker compose visto a partir do host
// (localhost:5433). Dentro dos containers, o compose sobrescreve com db:5432.
export const config = {
  port: readPort('PORT', 4000),
  db: {
    host: readString('DB_HOST', 'localhost'),
    port: readPort('DB_PORT', 5433),
    name: readString('DB_NAME', 'market'),
    user: readString('DB_USER', 'market'),
    password: readString('DB_PASSWORD', 'market'),
  },
  // Fotos enviadas pela tela de admin. Padrão: backend/uploads (vale para src/ e dist/).
  uploadDir: readString('UPLOAD_DIR', path.join(__dirname, '..', '..', 'uploads')),
};

import { config } from '../../src/config/env';
import { runMigrations } from '../../src/db/migrator';
import { sequelize } from '../../src/db/sequelize';

// Os testes apagam dados: só rodam contra um banco cujo nome termina em "_test".
if (!config.db.name.endsWith('_test')) {
  throw new Error(`Testes recusados: DB_NAME="${config.db.name}" não é um banco de testes`);
}

beforeAll(async () => {
  await runMigrations();
});

afterAll(async () => {
  await sequelize.close();
});

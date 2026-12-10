import { createApp } from './app';
import { config } from './config/env';
import { runMigrations } from './db/migrator';
import { seedIfEmpty } from './db/seed';
import { sequelize } from './db/sequelize';

async function main(): Promise<void> {
  await sequelize.authenticate();
  await runMigrations();
  await seedIfEmpty();

  createApp().listen(config.port, () => {
    console.log(`API ouvindo na porta ${config.port}`);
  });
}

main().catch((err) => {
  console.error('Falha ao iniciar a API:', err);
  process.exit(1);
});

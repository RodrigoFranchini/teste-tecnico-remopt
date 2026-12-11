import type { Migration } from '../migrator';

// Dois produtos com o mesmo nome confundiriam a lista e o carrinho. O índice no banco
// (sem diferenciar maiúsculas) segura até dois cadastros simultâneos com o mesmo nome.
export const up: Migration = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query(
    'CREATE UNIQUE INDEX products_name_unique ON products (lower(name))',
  );
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query('DROP INDEX IF EXISTS products_name_unique');
};

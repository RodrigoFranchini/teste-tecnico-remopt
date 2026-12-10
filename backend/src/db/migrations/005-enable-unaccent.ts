import type { Migration } from '../migrator';

// Habilita unaccent() para a busca por nome ignorar acentos ("feijao" encontra "Feijão").
export const up: Migration = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS unaccent');
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query('DROP EXTENSION IF EXISTS unaccent');
};

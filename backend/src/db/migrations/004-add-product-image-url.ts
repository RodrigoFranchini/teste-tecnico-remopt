import { DataTypes } from 'sequelize';
import type { Migration } from '../migrator';

// Foto de cada produto de exemplo, para bancos que já tinham sido populados pelo seed.
const seedImages: Record<string, string> = {
  'Arroz 5kg': 'arroz.jpg',
  'Azeite 500ml': 'azeite.jpg',
  'Banana prata (dúzia)': 'banana.jpg',
  'Café 500g': 'cafe.jpg',
  'Chocolate 90g': 'chocolate.jpg',
  'Detergente 500ml': 'detergente.jpg',
  'Feijão carioca 1kg': 'feijao.jpg',
  'Leite integral 1L': 'leite.jpg',
  'Macarrão espaguete 500g': 'macarrao.jpg',
  'Ovos (dúzia)': 'ovos.jpg',
  'Pão de forma': 'pao.jpg',
  'Queijo muçarela 200g': 'queijo.jpg',
};

export const up: Migration = async ({ context: queryInterface }) => {
  // Caminho relativo à API (ex.: /images/products/arroz.jpg); null = produto sem foto.
  await queryInterface.addColumn('products', 'image_url', {
    type: DataTypes.STRING(255),
    allowNull: true,
  });

  for (const [name, file] of Object.entries(seedImages)) {
    await queryInterface.bulkUpdate(
      'products',
      { image_url: `/images/products/${file}` },
      { name },
    );
  }
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.removeColumn('products', 'image_url');
};

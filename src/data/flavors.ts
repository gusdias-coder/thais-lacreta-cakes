/**
 * Sabores divulgados no Festival de Fatias de 2026.
 * FONTE: dados_empresa/02_catalogo_produtos.csv.
 * NÃO são catálogo atual de casamento nem estão confirmados como disponíveis hoje.
 */
export interface HistoricalFlavor {
  id: string;
  name: string;
  description: string;
  sourceLabel: string;
  sourceUrl: string;
}

const vivaParque =
  'https://vivaacidadenews.com.br/events/festival-de-fatias-shopping-parque-da-cidade/';
const vivaMorumbi =
  'https://vivaacidadenews.com.br/events/festival-de-fatias-movimenta-shopping-da-zona-sul/';
const abrasceMatilda =
  'https://abrasce.com.br/espaco-do-associado/entretenimento/bolo-matilda-pudim-e-morango-cravejado-estao-entre-os-destaques-da-segunda-edicao-do-festival-de-fatias-do-shopping-parque-da-cidade/';
const abrasceTendencia =
  'https://abrasce.com.br/espaco-do-associado/entretenimento/festival-de-fatias-leva-tendencia-dos-bolos-das-redes-sociais-ao-shopping-parque-da-cidade/';

export const historicalFlavors: HistoricalFlavor[] = [
  {
    id: 'matilda',
    name: 'Bolo Matilda',
    description: 'Massa de chocolate, cobertura/recheio de pudim e ganache.',
    sourceLabel: 'ABRASCE',
    sourceUrl: abrasceMatilda,
  },
  {
    id: 'pudim',
    name: 'Bolo Pudim',
    description: 'Massa de baunilha, recheio de pudim e creme de baunilha.',
    sourceLabel: 'Viva a Cidade News',
    sourceUrl: vivaParque,
  },
  {
    id: 'limao-siciliano-red-fruits',
    name: 'Limão Siciliano com Red Fruits',
    description: 'Massa cítrica, creme leve e frutas vermelhas.',
    sourceLabel: 'Viva a Cidade News',
    sourceUrl: vivaParque,
  },
  {
    id: 'morango-cravejado',
    name: 'Morango Cravejado',
    description: 'Massa de baunilha, creme leve e morangos frescos.',
    sourceLabel: 'Viva a Cidade News',
    sourceUrl: vivaParque,
  },
  {
    id: 'brigadeiro-tradicional',
    name: 'Brigadeiro tradicional',
    description: 'Descrição detalhada a confirmar com a Thais.',
    sourceLabel: 'ABRASCE',
    sourceUrl: abrasceTendencia,
  },
  {
    id: 'pistache-geleia-morangos',
    name: 'Pistache com geleia de morangos',
    description: 'Descrição e disponibilidade a confirmar com a Thais.',
    sourceLabel: 'ABRASCE',
    sourceUrl: abrasceTendencia,
  },
  {
    id: 'doce-de-leite-ameixa',
    name: 'Doce de leite com ameixa',
    description: 'Descrição e disponibilidade a confirmar com a Thais.',
    sourceLabel: 'ABRASCE',
    sourceUrl: abrasceTendencia,
  },
];

/** Usado também no texto da prévia do Festival (fonte principal). */
export const festivalReference = {
  label: 'Festival de Fatias — edições de 2026',
  sources: [
    { label: 'Viva a Cidade News — Parque da Cidade', url: vivaParque },
    { label: 'Viva a Cidade News — Morumbi Town', url: vivaMorumbi },
    { label: 'ABRASCE', url: abrasceTendencia },
  ],
};

import { historicalFlavors } from './flavors';

export const occasionOptions = [
  { id: 'casamento', label: 'Casamento', hint: 'Inclui mini weddings e grandes celebrações.' },
  { id: 'aniversario', label: 'Aniversário', hint: 'Celebração familiar ou entre amigos.' },
  { id: 'quinze_anos', label: '15 anos', hint: 'Festa de debutante.' },
  { id: 'batizado', label: 'Batizado', hint: 'Celebração religiosa ou familiar.' },
  { id: 'evento', label: 'Outro evento', hint: 'Chá, formatura, confraternização ou data especial.' },
] as const;

export type OccasionOptionId = (typeof occasionOptions)[number]['id'];

export const stylePreferenceOptions = [
  { id: 'classico', label: 'Clássico' },
  { id: 'floral', label: 'Floral' },
  { id: 'minimalista', label: 'Minimalista' },
  { id: 'contemporaneo', label: 'Contemporâneo' },
  { id: 'escultural', label: 'Escultural' },
  { id: 'nao_sei', label: 'Ainda não sei' },
] as const;

export const colorPreferenceOptions = [
  { id: 'branco', label: 'Branco', swatch: '#FFFEFC' },
  { id: 'marfim', label: 'Marfim', swatch: '#F1E7D8' },
  { id: 'champagne', label: 'Champagne', swatch: '#DCC8A5' },
  { id: 'rose', label: 'Rosé', swatch: '#D7B8B5' },
  { id: 'dourado', label: 'Dourado', swatch: '#B9975B' },
  { id: 'chocolate', label: 'Chocolate', swatch: '#44352E' },
  { id: 'verde', label: 'Verde', swatch: '#6E7F68' },
  { id: 'outras', label: 'Outras cores', swatch: 'transparent' },
] as const;

export const flavorPreferenceOptions = [
  ...historicalFlavors.map((flavor) => ({
    id: flavor.id,
    label: flavor.name,
    historical: true,
  })),
  { id: 'sem_preferencia', label: 'Sem preferência', historical: false },
  { id: 'prefiro_conversar', label: 'Prefiro conversar com a Thais', historical: false },
] as const;

export const extraOptions = [
  {
    id: 'doces',
    label: 'Doces finos artesanais',
    description: 'Para a mesa de doces. Tipos e valores a confirmar com a Thais.',
    quantityLabel: 'Quantidade aproximada de doces',
    quantityPlaceholder: 'Ex.: 80',
  },
  {
    id: 'fatias',
    label: 'Fatias personalizadas para convidados',
    description: 'Cores, fitas e monograma; para servir ou oferecer como lembrança.',
    quantityLabel: 'Quantidade aproximada de fatias',
    quantityPlaceholder: 'Ex.: 60',
  },
  {
    id: 'degustacao',
    label: 'Degustação',
    description: 'Aparece nos destaques do Instagram; formato, custo e horários a confirmar.',
    quantityLabel: null,
    quantityPlaceholder: null,
  },
] as const;

export const quoteSteps = [
  { id: 1, slug: 'ocasiao', title: 'A ocasião', short: 'Ocasião', caption: 'Conte o momento que você está celebrando.' },
  { id: 2, slug: 'encontro', title: 'O encontro', short: 'Local', caption: 'Onde e para quantas pessoas será a festa.' },
  { id: 3, slug: 'estilo', title: 'O estilo', short: 'Estilo', caption: 'As cores, o clima e os sabores que você imagina.' },
  { id: 4, slug: 'referencias', title: 'As referências', short: 'Referências', caption: 'O que você salvou e o que mais gostaria de incluir.' },
  { id: 5, slug: 'contato', title: 'O contato', short: 'Contato', caption: 'Só o necessário para a Thais saber com quem falar.' },
  { id: 6, slug: 'revisao', title: 'A revisão', short: 'Revisão', caption: 'Confira, edite se quiser e copie sua solicitação.' },
] as const;

export type ExtraId = (typeof extraOptions)[number]['id'];

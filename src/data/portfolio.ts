import type { ImageMetadata } from 'astro';
import { images } from './images';

export type OccasionId = 'casamento' | 'celebracoes' | 'fatias';
export type StyleId = 'classico' | 'floral' | 'minimalista' | 'contemporaneo';

export interface FilterOption<T extends string> {
  id: T | 'todos';
  label: string;
}

export const occasionOptions: FilterOption<OccasionId>[] = [
  { id: 'todos', label: 'Todas' },
  { id: 'casamento', label: 'Casamento' },
  { id: 'celebracoes', label: 'Celebrações' },
  { id: 'fatias', label: 'Fatias & mesa' },
];

export const styleOptions: FilterOption<StyleId>[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'classico', label: 'Clássico' },
  { id: 'floral', label: 'Floral' },
  { id: 'minimalista', label: 'Minimalista' },
  { id: 'contemporaneo', label: 'Contemporâneo' },
];

export const occasionLabels: Record<OccasionId, string> = {
  casamento: 'Casamento',
  celebracoes: 'Celebrações',
  fatias: 'Fatias & mesa',
};

export const styleLabels: Record<StyleId, string> = {
  classico: 'Clássico',
  floral: 'Floral',
  minimalista: 'Minimalista',
  contemporaneo: 'Contemporâneo',
};

export interface PortfolioItem {
  id: string;
  image: ImageMetadata;
  title: string;
  alt: string;
  occasion: OccasionId;
  styles: StyleId[];
  caption: string;
  /** Enquadramento sugerido para recortes editoriais. */
  position: string;
  sourceUrl: string;
}

/**
 * Acervo ILUSTRATIVO da prévia. Todas as fotos são do banco Pexels e NÃO
 * retratam trabalhos da Thais Lacreta Cakes. As legendas descrevem a imagem.
 * Substituir somente por fotos autorizadas do atelier na versão oficial.
 */
export const portfolioItems: PortfolioItem[] = [
  {
    id: 'classico-tres-andares',
    image: images['cake-classic-three-tier'],
    title: 'Clássico de três andares',
    alt: 'Bolo branco de três andares com detalhes de pérolas e flores brancas sobre suporte de vidro.',
    occasion: 'casamento',
    styles: ['classico', 'floral'],
    caption: 'Camadas retas, pérolas e flores brancas em uma composição clássica.',
    position: '50% 42%',
    sourceUrl:
      'https://www.pexels.com/photo/elegant-three-tier-white-wedding-cake-with-flowers-29388913/',
  },
  {
    id: 'classico-flores-brancas',
    image: images['cake-classic-floral'],
    title: 'Clássico com flores brancas',
    alt: 'Bolo de casamento branco de três andares com pérolas e flores brancas, cercado por arranjos florais.',
    occasion: 'casamento',
    styles: ['classico', 'floral'],
    caption: 'O repertório clássico visto de outro ângulo, com arranjo floral ao redor.',
    position: '50% 48%',
    sourceUrl:
      'https://www.pexels.com/photo/elegant-white-wedding-cake-with-floral-decor-29388918/',
  },
  {
    id: 'perolas-sobre-marfim',
    image: images['cake-pearl-two-tier'],
    title: 'Pérolas sobre marfim',
    alt: 'Bolo de dois andares em tom marfim coberto por pérolas delicadas e base de flores secas.',
    occasion: 'casamento',
    styles: ['minimalista'],
    caption: 'Dois andares cobertos por pérolas delicadas, em uma leitura mais contida.',
    position: '50% 45%',
    sourceUrl:
      'https://www.pexels.com/photo/elegant-two-tier-white-wedding-cake-with-floral-decor-30521670/',
  },
  {
    id: 'cascata-floral',
    image: images['cake-floral-cascade'],
    title: 'Cascata floral',
    alt: 'Bolo branco de vários andares com aplicações de renda e flores brancas descendo pela lateral.',
    occasion: 'casamento',
    styles: ['classico', 'floral'],
    caption: 'Vários andares com aplicações de renda e uma cascata de flores brancas.',
    position: '50% 40%',
    sourceUrl:
      'https://www.pexels.com/photo/wedding-cake-adourned-with-flowers-26774581/',
  },
  {
    id: 'perolas-e-rosas',
    image: images['cake-pearl-roses'],
    title: 'Pérolas e rosas',
    alt: 'Bolo branco de dois andares com pérolas, rosas brancas e acabamento texturizado na base.',
    occasion: 'casamento',
    styles: ['floral'],
    caption: 'Pérolas, rosas brancas e acabamento texturizado em camadas.',
    position: '50% 42%',
    sourceUrl:
      'https://www.pexels.com/photo/close-up-of-wedding-cake-15637219/',
  },
  {
    id: 'dezessete-em-rose',
    image: images['party-rose-15'],
    title: 'Dezessete em rosé',
    alt: 'Bolo rosé de dois andares com pérolas e rosas, em mesa de festa com luzes ao fundo.',
    occasion: 'celebracoes',
    styles: ['floral'],
    caption: 'Bolo rosé de dois andares com pérolas e rosas, em ambiente de festa.',
    position: '50% 45%',
    sourceUrl:
      'https://www.pexels.com/photo/elegant-pink-birthday-cake-with-floral-decor-34833097/',
  },
  {
    id: 'flores-de-acucar',
    image: images['party-sugar-flowers'],
    title: 'Flores de açúcar em close',
    alt: 'Bolo cor de blush com flores modeladas em branco e rosa sobre a superfície.',
    occasion: 'celebracoes',
    styles: ['floral'],
    caption: 'Flores modeladas em branco e rosa sobre bolo cor de blush, em luz suave.',
    position: '50% 46%',
    sourceUrl:
      'https://www.pexels.com/photo/elegant-floral-birthday-cake-with-sugar-flowers-30469068/',
  },
  {
    id: 'mesa-de-festa',
    image: images['party-sweet-table'],
    title: 'Mesa de festa',
    alt: 'Bolo rosé de três andares em mesa decorada com flores e doces coloridos.',
    occasion: 'celebracoes',
    styles: ['contemporaneo'],
    caption: 'Bolo rosé de três andares em mesa decorada com doces e flores.',
    position: '50% 50%',
    sourceUrl:
      'https://www.pexels.com/photo/pink-birthday-celebration-with-elegant-cake-and-roses-28504174/',
  },
  {
    id: 'fatia-em-camadas',
    image: images['slice-chocolate'],
    title: 'Fatia em camadas',
    alt: 'Fatia de bolo com camadas alternadas de chocolate e baunilha, servida em prato branco.',
    occasion: 'fatias',
    styles: ['contemporaneo'],
    caption: 'Fatia com camadas alternadas de chocolate e baunilha, servida em prato branco.',
    position: '55% 50%',
    sourceUrl:
      'https://www.pexels.com/photo/delicious-chocolate-and-vanilla-layer-cake-with-strawberry-31336127/',
  },
  {
    id: 'fatia-de-morango',
    image: images['slice-strawberry'],
    title: 'Fatia de morango',
    alt: 'Fatia de bolo amarelo com creme rosé e morangos frescos, acompanhada de garfinho dourado.',
    occasion: 'fatias',
    styles: ['classico', 'floral'],
    caption: 'Fatia de bolo amarelo com creme rosé e morangos frescos.',
    position: '50% 45%',
    sourceUrl:
      'https://www.pexels.com/photo/delicious-strawberry-layer-cake-slice-on-plate-37271307/',
  },
];

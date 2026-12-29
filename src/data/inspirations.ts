import { portfolioItems, type PortfolioItem } from './portfolio';

export type InspirationCategoryId = 'casamento' | 'celebracoes' | 'fatias' | 'doces';

export const inspirationCategories: { id: InspirationCategoryId | 'todas'; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'casamento', label: 'Casamento' },
  { id: 'celebracoes', label: 'Celebrações' },
  { id: 'fatias', label: 'Fatias' },
  { id: 'doces', label: 'Doces finos' },
];

export const inspirationCategoryLabels: Record<InspirationCategoryId, string> = {
  casamento: 'Casamento',
  celebracoes: 'Celebrações',
  fatias: 'Fatias',
  doces: 'Doces finos',
};

export interface Inspiration {
  id: string;
  title: string;
  category: InspirationCategoryId;
  service: string;
  /** Frase curta que descreve a direção visual da imagem ilustrativa. */
  blurb: string;
  tags: string[];
  portfolioId: string;
  /** Ressalva visível quando o serviço depende de confirmação. */
  caveat?: string;
}

/**
 * Dez direções visuais para inspirar o pedido. Todas usam fotos Pexels
 * ilustrativas e se conectam a serviços confirmados no catálogo da empresa
 * (dados_empresa/02_catalogo_produtos.csv). Não são produtos cadastrados.
 */
export const inspirations: Inspiration[] = [
  {
    id: 'classico-tres-andares',
    title: 'Clássico de três andares',
    category: 'casamento',
    service: 'Bolos de casamento personalizados',
    blurb: 'Flores brancas em relevo entre os andares e pequenas pérolas em volta de cada camada.',
    tags: ['Clássico', 'Floral'],
    portfolioId: 'classico-tres-andares',
  },
  {
    id: 'fatia-em-camadas',
    title: 'Fatia em camadas',
    category: 'fatias',
    service: 'Fatias personalizadas para convidados',
    blurb: 'Uma ideia para o corte do bolo, com contraste de cores entre massa e recheio.',
    tags: ['Fatias'],
    portfolioId: 'fatia-em-camadas',
  },
  {
    id: 'classico-flores-brancas',
    title: 'Clássico com flores brancas',
    category: 'casamento',
    service: 'Bolos de casamento personalizados',
    blurb: 'Camadas retas, pérolas e flores brancas para um casamento atemporal.',
    tags: ['Clássico', 'Floral'],
    portfolioId: 'classico-flores-brancas',
  },
  {
    id: 'perolas-sobre-marfim',
    title: 'Pérolas sobre marfim',
    category: 'casamento',
    service: 'Bolos de casamento personalizados',
    blurb: 'Dois andares e pérolas delicadas para quem prefere linhas mais limpas.',
    tags: ['Minimalista'],
    portfolioId: 'perolas-sobre-marfim',
  },
  {
    id: 'cascata-floral',
    title: 'Cascata floral',
    category: 'casamento',
    service: 'Bolos de casamento personalizados',
    blurb: 'Vários andares com aplicações de renda e flores brancas descendo pela lateral.',
    tags: ['Clássico', 'Floral'],
    portfolioId: 'cascata-floral',
  },
  {
    id: 'perolas-e-rosas',
    title: 'Pérolas e rosas',
    category: 'casamento',
    service: 'Bolos de casamento personalizados',
    blurb: 'Rosas brancas, pérolas e textura em camadas para um clima romântico.',
    tags: ['Floral'],
    portfolioId: 'perolas-e-rosas',
  },
  {
    id: 'dezessete-em-rose',
    title: 'Dezessete em rosé',
    category: 'celebracoes',
    service: 'Bolos de aniversários, 15 anos, batizados e eventos',
    blurb: 'Paleta rosé com pérolas e rosas para uma celebração de 15 anos.',
    tags: ['15 anos', 'Floral'],
    portfolioId: 'dezessete-em-rose',
  },
  {
    id: 'flores-de-acucar',
    title: 'Flores de açúcar em close',
    category: 'celebracoes',
    service: 'Bolos de aniversários, 15 anos, batizados e eventos',
    blurb: 'Flores modeladas em branco e rosa, em luz suave e paleta blush.',
    tags: ['Floral', 'Flores de açúcar'],
    portfolioId: 'flores-de-acucar',
  },
  {
    id: 'fatia-de-morango',
    title: 'Fatia de morango',
    category: 'fatias',
    service: 'Fatias personalizadas para convidados',
    blurb:
      'Uma lembrança doce para os convidados. O serviço confirmado inclui cores, fitas e monograma; detalhes e quantidades são combinados com a Thais.',
    tags: ['Fatias', 'Lembrança'],
    portfolioId: 'fatia-de-morango',
  },
  {
    id: 'mesa-de-festa',
    title: 'Mesa de festa',
    category: 'doces',
    service: 'Doces finos artesanais',
    blurb: 'Mesa em rosa e doces coloridos para compor a celebração ao lado do bolo.',
    tags: ['Mesa de doces'],
    portfolioId: 'mesa-de-festa',
    caveat: 'Tipos de doces finos e valores: confirmar com a Thais.',
  },
];

export interface InspirationWithMedia extends Inspiration {
  media: PortfolioItem;
}

const portfolioMap = new Map(portfolioItems.map((item) => [item.id, item]));

export const inspirationsWithMedia: InspirationWithMedia[] = inspirations.map((item) => {
  const media = portfolioMap.get(item.portfolioId);
  if (!media) throw new Error(`Mídia não encontrada para a inspiração ${item.id}`);
  return { ...item, media };
});

/** Serviços confirmados no catálogo (para o bloco "O que já é confirmado"). */
export const confirmedServices = [
  {
    title: 'Bolos de casamento personalizados',
    detail: 'Do clássico ao contemporâneo, para mini weddings e grandes celebrações.',
    status: 'confirmado' as const,
  },
  {
    title: 'Bolos de celebração',
    detail: 'Aniversários, 15 anos, batizados e eventos, com projetos autorais e flores de açúcar artesanais.',
    status: 'confirmado' as const,
  },
  {
    title: 'Fatias personalizadas para convidados',
    detail: 'Cores, fitas e monograma; para servir ou oferecer como lembrança.',
    status: 'confirmado' as const,
  },
  {
    title: 'Doces finos artesanais',
    detail: 'Para mesa de doces. Tipos disponíveis e valores ainda não foram confirmados.',
    status: 'a_confirmar' as const,
  },
  {
    title: 'Degustação',
    detail: 'Aparece nos destaques do Instagram do atelier. Formato, custo e horários ainda não foram verificados.',
    status: 'a_confirmar' as const,
  },
];

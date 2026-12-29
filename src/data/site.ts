/**
 * Dados públicos verificados em 29/12/2026 (ver dados_empresa/ e README.md).
 * Nada aqui deve ser alterado por suposição: valores não confirmados ficam
 * fora do site ou rotulados como "A confirmar" nas páginas.
 */
export const site = {
  name: 'Thais Lacreta Cakes',
  shortName: 'Thais Lacreta',
  signatureSub: 'cakes · atelier',
  tagline: 'Atelier de bolos autorais',
  city: 'São Paulo',
  region: 'Morumbi / Vila Andrade',
  phoneDisplay: '+55 11 97744-4501',
  phoneRaw: '+5511977444501',
  phoneLocal: '(11) 97744-4501',
  /**
   * Número verificado no perfil público. O link direto só será ativado na
   * versão oficial, após validação em celular. Na prévia não há envio.
   */
  whatsappFutureUrl: 'https://wa.me/5511977444501',
  instagramHandle: '@thaislacretacakes',
  instagram: 'https://www.instagram.com/thaislacretacakes/',
  facebook: 'https://www.facebook.com/280560388818632',
  maps: 'https://www.google.com/maps/search/?api=1&query=Thais%20Lacreta%20Cakes%20Morumbi%20Sao%20Paulo',
  google: {
    score: '5,0',
    count: 10,
    checkedAt: '29/12/2026',
  },
  instagramStats: {
    followers: '4.397',
    posts: '3.074',
    checkedAt: '29/12/2026',
  },
  agendaNote: 'Agenda 2027 anunciada em 29/12/2026; disponibilidade específica mediante consulta.',
  press: [
    {
      label: 'Morumbi Town Shopping — 1ª edição do Festival de Fatias',
      detail: 'Sabores exclusivos assinados por Thais Lacreta (2026).',
      url: 'https://abrasce.com.br/espaco-do-associado/evento/morumbi-town-shopping-realiza-sua-primeira-edicao-do-festival-de-fatias-com-sabores-exclusivos-assinados-por-thais-lacreta/',
      source: 'ABRASCE',
    },
    {
      label: 'Shopping Parque da Cidade — 2ª edição do Festival de Fatias',
      detail: 'Bolo Matilda, Pudim e Morango Cravejado entre os destaques (2026).',
      url: 'https://abrasce.com.br/espaco-do-associado/entretenimento/bolo-matilda-pudim-e-morango-cravejado-estao-entre-os-destaques-da-segunda-edicao-do-festival-de-fatias-do-shopping-parque-da-cidade/',
      source: 'ABRASCE',
    },
  ],
  demoNote:
    'Prévia demonstrativa, não oficial. Imagens ilustrativas licenciadas (Pexels) não retratam trabalhos da Thais Lacreta Cakes.',
  version: 'prévia 1.0 · 29/12/2026',
} as const;

export const navItems = [
  { href: '/', label: 'Início' },
  { href: '/portfolio/', label: 'Portfólio' },
  { href: '/inspiracoes/', label: 'Inspirações', showSavedCount: true },
  { href: '/guia/', label: 'Guia' },
  { href: '/perguntas-frequentes/', label: 'Dúvidas' },
  { href: '/atelier/', label: 'Atelier' },
] as const;

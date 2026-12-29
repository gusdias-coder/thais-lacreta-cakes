export type ContentStatus = 'confirmado' | 'a_confirmar' | 'misto' | 'previa';

export const statusLabels: Record<ContentStatus, string> = {
  confirmado: 'Confirmado',
  a_confirmar: 'A confirmar',
  misto: 'Confirmado + a confirmar',
  previa: 'Sobre a prévia',
};

/* ------------------------------------------------------------------ */
/* Guia de contratação                                                 */
/* ------------------------------------------------------------------ */

export interface GuideStep {
  number: string;
  title: string;
  body: string;
  status: ContentStatus;
}

export const guideSteps: GuideStep[] = [
  {
    number: '01',
    title: 'Você organiza o pedido',
    body: 'Reúna ocasião, data (se já houver), local, número aproximado de convidados, estilo, cores e referências. Nesta prévia, o formulário faz isso em cinco etapas e gera um resumo copiável que você pode revisar antes de conversar com a Thais.',
    status: 'previa',
  },
  {
    number: '02',
    title: 'A Thais analisa e responde',
    body: 'O orçamento é personalizado, confirmado pela própria Thais. Ela verifica a disponibilidade para a sua data e apresenta valor, detalhes e condições para o projeto.',
    status: 'confirmado',
  },
  {
    number: '03',
    title: 'Degustação',
    body: 'A degustação aparece nos destaques do Instagram do atelier. Formato, custo, horários e regras ainda não foram verificados — pergunte à Thais se faz sentido para o seu pedido.',
    status: 'a_confirmar',
  },
  {
    number: '04',
    title: 'Produção e entrega',
    body: 'Prazo de produção, retirada, entrega ou montagem no local, formas de pagamento e demais condições serão informados pela Thais no orçamento. Nada disso está confirmado publicamente até o fechamento desta prévia.',
    status: 'a_confirmar',
  },
];

export const confirmedFacts = [
  'Orçamento personalizado para cada projeto (confirmado pela Thais em 29/12/2026).',
  'Bolos de casamento personalizados, do clássico ao contemporâneo, para mini weddings e grandes celebrações.',
  'Bolos de aniversários, 15 anos, batizados e eventos, com projetos autorais e flores de açúcar artesanais.',
  'Fatias personalizadas para convidados, com cores, fitas e monograma, para servir ou oferecer como lembrança.',
  'Doces finos artesanais para mesa de doces — tipos disponíveis e valores ainda a confirmar.',
  'Atelier em São Paulo, região de Morumbi / Vila Andrade; Instagram ativo e agenda 2027 anunciada em 29/12/2026 (disponibilidade mediante consulta).',
];

export const pendingFacts = [
  'Valores atuais de bolos, fatias, doces e degustação; formas de pagamento e condições comerciais.',
  'Antecedência mínima e regras de reserva de data.',
  'Tamanhos, andares, porções e catálogo atual de sabores — especialmente para casamentos.',
  'Formato, custo e horários da degustação.',
  'Entrega, retirada, montagem no local e área atendida.',
  'Alergênicos, opções para restrições alimentares e risco de contaminação cruzada.',
  'Endereço exato, horário de atendimento e se há atendimento presencial.',
  'Fotos, logo atual e depoimentos autorizados para publicação.',
];

export const prepareChecklist = [
  'Tenha em mente a ocasião e, se possível, a data desejada — sem problema se ainda não estiver definida.',
  'Anote a cidade ou o local da celebração e uma estimativa de convidados.',
  'Salve no catálogo as inspirações que combinam com o estilo e as cores que você imagina.',
  'Pense em sabores de sua preferência e registre restrições alimentares para a Thais avaliar.',
  'Considere se quer incluir doces finos, fatias personalizadas ou degustação na conversa.',
  'Revise o resumo com calma: ele organiza o pedido, mas não confirma disponibilidade, preço nem reserva.',
];

/* ------------------------------------------------------------------ */
/* Perguntas frequentes                                                */
/* ------------------------------------------------------------------ */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  status: ContentStatus;
  related?: { label: string; href: string };
}

export interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

export const faqGroups: FaqGroup[] = [
  {
    id: 'orcamento-e-agenda',
    title: 'Orçamento e agenda',
    items: [
      {
        id: 'como-funciona-orcamento',
        question: 'Como funciona o orçamento?',
        status: 'confirmado',
        answer:
          'A Thais confirmou que trabalha com orçamento personalizado: cada projeto é analisado individualmente. Valores atuais de bolos, fatias, doces e degustação não são publicados. Use o pedido desta prévia para adiantar ocasião, data, local, convidados, estilo e referências; a Thais confirma valor, disponibilidade e detalhes.',
        related: { label: 'Montar meu pedido', href: '/orcamento/' },
      },
      {
        id: 'antecedencia-minima',
        question: 'Qual é a antecedência mínima?',
        status: 'a_confirmar',
        answer:
          'Ainda não há uma antecedência mínima confirmada. O atelier anunciou a agenda 2027 aberta em 29/12/2026, mas cada data depende de consulta. Informe sua data no pedido — ou marque “ainda não tenho data definida” — para que a Thais responda.',
        related: { label: 'Consultar minha data no pedido', href: '/orcamento/' },
      },
      {
        id: 'disponibilidade-data',
        question: 'Como sei se a Thais atende a minha data?',
        status: 'a_confirmar',
        answer:
          'Não existe calendário público em tempo real nesta prévia e nenhuma data é reservada pelo site. A disponibilidade é confirmada pessoalmente pela Thais após a solicitação.',
      },
      {
        id: 'como-pedir',
        question: 'Qual é o jeito mais rápido de pedir orçamento?',
        status: 'previa',
        answer:
          'Nesta prévia, preencha o pedido em cinco etapas, revise o resumo e copie o texto. Ele não é enviado automaticamente: você decide quando e como conversar com a Thais. Na versão oficial, o envio ao WhatsApp será ativado após validação.',
        related: { label: 'Ver o guia de contratação', href: '/guia/' },
      },
    ],
  },
  {
    id: 'bolo-e-sabores',
    title: 'Bolo, tamanho e sabores',
    items: [
      {
        id: 'tamanho-porcoes',
        question: 'Há tabela de tamanhos, andares e porções?',
        status: 'a_confirmar',
        answer:
          'Não há tabela pública confirmada de andares, tamanho ou rendimento por porção. O pedido registra o número aproximado de convidados e a ocasião para que a Thais indique o dimensionamento adequado.',
      },
      {
        id: 'sabores-disponiveis',
        question: 'Quais sabores estão disponíveis?',
        status: 'a_confirmar',
        answer:
          'O catálogo atual de sabores — especialmente para casamentos — ainda não foi confirmado. Os sabores divulgados em 2026 (Bolo Matilda, Bolo Pudim, Limão Siciliano com Red Fruits, Morango Cravejado, Brigadeiro tradicional, Pistache com geleia de morangos e Doce de leite com ameixa) foram do Festival de Fatias e não formam uma lista atual. Use o campo de sabores do pedido como preferência e confirme com a Thais.',
        related: { label: 'Ver sabores do festival', href: '/inspiracoes/#sabores' },
      },
      {
        id: 'personalizacao',
        question: 'Dá para personalizar estilo, cores e flores?',
        status: 'confirmado',
        answer:
          'Os serviços confirmados incluem projetos autorais com flores de açúcar artesanais, do clássico ao contemporâneo, além de fatias personalizadas com cores, fitas e monograma. Salve as inspirações que combinam com você e conte suas preferências no pedido; a Thais confirma o que é possível para o seu projeto.',
        related: { label: 'Explorar inspirações', href: '/inspiracoes/' },
      },
      {
        id: 'doces-e-fatias',
        question: 'Quais são os complementos para os convidados?',
        status: 'misto',
        answer:
          'São confirmados doces finos artesanais para mesa de doces (tipos disponíveis e valores a confirmar) e fatias personalizadas para convidados, com cores, fitas e monograma, para servir ou oferecer como lembrança. Você pode marcar esses interesses no pedido.',
      },
    ],
  },
  {
    id: 'degustacao',
    title: 'Degustação',
    items: [
      {
        id: 'como-funciona-degustacao',
        question: 'Há degustação? Como funciona?',
        status: 'a_confirmar',
        answer:
          'A degustação aparece nos destaques do Instagram do atelier, mas formato, custo, horários e regras não foram verificados. Marque o interesse no pedido para que a Thais explique como funciona.',
      },
    ],
  },
  {
    id: 'entrega-e-valores',
    title: 'Entrega, retirada e valores',
    items: [
      {
        id: 'entrega-retirada',
        question: 'Como funcionam entrega, retirada e montagem no local?',
        status: 'a_confirmar',
        answer:
          'Essas condições ainda não foram confirmadas. O atelier fica na região de Morumbi / Vila Andrade, em São Paulo, mas não há informação pública validada sobre área de entrega, frete, montagem ou retirada. Informe o local no pedido para a Thais responder.',
      },
      {
        id: 'precos-pagamento',
        question: 'Quais são os preços e as formas de pagamento?',
        status: 'a_confirmar',
        answer:
          'Os preços atuais e as condições comerciais não são publicados. A Thais informa valores, formas de pagamento e condições no orçamento personalizado, depois de entender o que você precisa.',
      },
    ],
  },
  {
    id: 'cuidados',
    title: 'Cuidados e restrições',
    items: [
      {
        id: 'alergenicos',
        question: 'Há opções para restrições alimentares ou alergias?',
        status: 'a_confirmar',
        answer:
          'Não há informação pública confirmada sobre alergênicos, opções sem glúten ou lactose, alternativas veganas ou risco de contaminação cruzada. Registre sua restrição no pedido para que a Thais diga o que é possível. Esta prévia não substitui orientação médica e não promete segurança alimentar.',
      },
    ],
  },
  {
    id: 'atelier-e-previa',
    title: 'Atelier e esta prévia',
    items: [
      {
        id: 'onde-fica',
        question: 'Onde fica o atelier? Posso visitar?',
        status: 'a_confirmar',
        answer:
          'A localização pública indica São Paulo, região de Morumbi / Vila Andrade. Listagens públicas divergem sobre o endereço exato e não há horário de atendimento confirmado; por isso a prévia não publica rua, número nem horários. A Thais confirma o local de retirada e se há atendimento presencial.',
        related: { label: 'Ver página do atelier', href: '/atelier/' },
      },
      {
        id: 'o-que-e-esta-previa',
        question: 'O que é esta prévia?',
        status: 'previa',
        answer:
          'É uma demonstração comercial privada, ainda não oficial, criada para a Thais conhecer a proposta. As fotos são ilustrativas do banco Pexels e não retratam trabalhos do atelier; o pedido é montado e copiado no seu navegador, sem envio de dados.',
      },
      {
        id: 'fotos-sao-da-thais',
        question: 'As fotos são de bolos da Thais?',
        status: 'previa',
        answer:
          'Não. Nesta prévia, todas as fotos são ilustrativas, licenciadas do banco Pexels, e servem apenas como referência visual. O portfólio com trabalhos reais será publicado somente com autorização e arquivos oficiais do atelier.',
        related: { label: 'Entender o portfólio editorial', href: '/portfolio/' },
      },
    ],
  },
];

# Thais Lacreta Cakes · Prévia demonstrativa

Projeto Astro estático em português. A branch local `previa/evolucao` parte de `349f228`. O resultado de desenvolvimento fica em `dist/`. A pasta versionada `docs/` preserva a publicação anterior até a aprovação. Não enviar pedidos nem ativar indexação, domínio ou publicação.

## Executar e conferir

Com Node e npm compatíveis com o lockfile, a partir da raiz do repositório no PowerShell, execute

```powershell
npm ci
npx playwright install chromium firefox webkit
$env:BASE_PATH = '/thais-lacreta-cakes/'
$env:SITE_URL = 'https://gusdias-coder.github.io'
npm run check
npm run build
npm run test:e2e
node tests/server.cjs dist 4382
```

Abra [a prévia local](http://127.0.0.1:4382/thais-lacreta-cakes/). O servidor serve somente os arquivos do build sob a base indicada. Pare com Ctrl+C. Para desenvolvimento com recarga, use `npm run dev` com as mesmas variáveis. O teste inicia um servidor separado em 4383. Os relatórios e imagens ficam em `test-results/evidence` ou em `$env:EVIDENCE`. Em outro terminal, com o servidor de 4382 ativo, execute `node tests/metrics.cjs 4382 depois` para medir a página inicial. Nunca envie os relatórios ao Pages.

## Limites da prévia

- As fotografias são referências ilustrativas licenciadas do Pexels. A marca é tipográfica e provisória. Não subir arquivos de pesquisa, materiais não autorizados, dados comerciais internos ou conversas.
- O navegador guarda IDs das inspirações e campos estruturados do rascunho, incluindo cidade ou local, data e quantidades. Evite endereços completos. Nome, contato, observações, restrições, cores livres e referências digitadas não vão para o rascunho. Recomeçar preserva as inspirações. Use o catálogo para removê-las.
- A revisão gera o mesmo texto para copiar e baixar. A cópia e o arquivo ficam sob controle de quem os cria. Nenhum dado é transmitido pelo formulário.
- O gerador de link em `src/lib/whatsapp.ts` tem aprovação falsa e número vazio. Não reutilizar automaticamente o contato público. Só após validação da empresa, do fluxo e do destino, configurar o número internacional e a aprovação, rever avisos de privacidade e demonstração, validar o texto e os limites do link em aparelho real e atualizar os testes. O link apenas abre o compositor por clique. A confirmação do envio continua com o visitante.
- Os sete sabores remetem ao Festival de Fatias de 2026. A disponibilidade atual e as regras de degustação dependem da Thais. Nenhum preço, pagamento, reserva ou data é confirmado automaticamente.

## Atualizar o GitHub Pages somente depois da aprovação

1. Compare sua branch com `origin/main` atualizado e integre eventuais mudanças antes de prosseguir. Revise o build e os testes acima em um checkout limpo. Confira a configuração de publicação de `main` pela pasta `/docs`.
2. Em uma branch de publicação, substitua os artefatos antigos dentro de `docs/` pelo conteúdo de `dist/`, incluindo `404.html`, `robots.txt` e `_assets/`. Mantenha o arquivo vazio `docs/.nojekyll`. Remova somente artefatos obsoletos do build anterior após revisar o diff. Não copie a pasta pai.
3. Valide a cópia com `node tests/server.cjs docs 4382` e inspecione a página inicial, 404, navegação, imagens, OG, rascunho e revisão. Confira `git diff --stat` e `git status --short`. Faça commit da publicação separado das mudanças de fonte.
4. Com autorização explícita, envie a branch para revisão e integre à branch de publicação. Verifique o Pages e as oito rotas após o deploy. Se necessário, reverta o commit de publicação. A nova prévia deve continuar com avisos e noindex. A conversão para site oficial é outra decisão.

## Histórico desta evolução

### 29/12/2026 19:01 — Evolução 1 · Auditoria
As oito páginas disponíveis no Pages correspondiam a `docs/` em `349f228`. Preservadas as correções de texto em cinco arquivos. Priorizados o vínculo entre galeria e pedido, a privacidade, a primeira dobra e a navegação por teclado.

### 29/12/2026 19:04 — Evolução 2 · Interface e navegação
Atualizados hero, estilos, trilho, portfólio e catálogo em src. Dez fotos têm IDs consistentes, com migração de favorito antigo. Astro check aprovado. Validação visual e de gestos na matriz final. Próximo passo, revisão do formulário.


### 29/12/2026 19:06 — Evolução 3 · Jornada do pedido
Em src/pages/orcamento.astro e src/scripts/quote.ts, seis etapas com miniaturas, cores livres, correção direta e quantidades opcionais. Degustação retirada das opções. Canal em src/lib/whatsapp.ts desligado e sem destino. Astro check passou. Próximo passo, alinhar guia, catálogo e FAQ.


### 29/12/2026 19:07 — Evolução 4 · Conteúdo comercial
Início, catálogo, atelier, guia e FAQ agora orientam o pedido por referências, sem tratar degustação como serviço disponível. Revisão com catálogo interno e Astro check. Próximo passo, otimização e build.


### 29/12/2026 19:09 — Evolução 5 · Mídias e metadados
As 13 imagens de src/assets/images conferem por hash com o banco Pexels inventariado. Astro check sem erros, build de oito páginas em dist com 138 AVIF, 148 WebP e três fontes locais. CSS por grupo de rotas, JSON-LD WebPage em BaseLayout. Próximo passo, medir e testar no subdiretório.

### 29/12/2026 19:22 — Evolução 6 · Qualidade e entrega
Build de 8 rotas validado em dist. Suíte em tests e playwright.config.mjs com 39 aprovações em Chromium, Firefox e WebKit. Corrigidos canonical da 404, foco, zoom, mensagens e navegação. LCP mediano móvel 1,168 s e desktop 0,668 s. CLS móvel zero e desktop 0,00453. INP de campo e iPhone físico não medidos. Sem deploy. Próximo passo, validação da apresentação e do atendimento.


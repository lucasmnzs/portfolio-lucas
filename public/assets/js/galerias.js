// Conteúdo das galerias em pop-up. Os campos terminados em En são a versão em inglês (en.html). Só dados: o comportamento está em galeria.js.
// Para criar uma galeria nova, acrescente uma chave aqui e um botão
// <button class="repo lb-open" type="button" data-galeria="SUA_CHAVE"> no card do projeto.
window.GALERIAS = {
  energia: {
    titulo: "Gestão de projetos em empresas de energia",
    tituloEn: "Project management at energy companies",
    nota: "Capturas reais do painel. Nome do cliente, pessoas e valores cobertos.",
    notaEn: "Real dashboard screenshots. Client name, people and figures masked.",
    pasta: "assets/img/projetos/energia/",
    itens: [
      {src:"painel-01-visao-geral.png", cap:"Visão geral da carteira: projetos por estágio, avanço físico e financeiro, status de cronograma e de orçamento, e um painel de insights com prazo médio de partida e média de rebaselines.", capEn:"Portfolio overview: projects by stage, physical and financial progress, schedule and budget status, and an insights panel with average time to start and average number of rebaselines."},
      {src:"painel-02-obrigacao-regulatoria.png", cap:"Obrigação regulatória: saldos das contas contábeis ao longo do tempo, investimentos contratados e em prospecção, e simulações de cenário sobre a receita operacional líquida.", capEn:"Regulatory obligation: ledger account balances over time, contracted and prospective investments, and scenario simulations on net operating revenue."},
      {src:"painel-03-status-report-lista.png", cap:"Carteira completa com SPI, CPI e variação contra a linha de base, para achar em segundos o projeto que saiu da rota.", capEn:"Full portfolio with SPI, CPI and variance against the baseline, to spot the off-track project in seconds."},
      {src:"painel-04-status-report-detalhe.png", cap:"Drill-down de um projeto: riscos, plano de ação com prazo, nove indicadores comparados à baseline e a curva S de avanço físico.", capEn:"Project drill-down: risks, action plan with deadlines, nine indicators against the baseline and the physical-progress S-curve."},
      {src:"painel-05-operacional.png", cap:"Pendências administrativas, financeiras, regulatórias e de resultados-chave, cada uma com operação, responsável e prazo.", capEn:"Administrative, financial, regulatory and key-result pending items, each with its operation, owner and deadline."},
      {src:"painel-06-checklist.png", cap:"Matriz de conformidade: cada projeto cruzado com cada critério de atualização e cada resultado-chave.", capEn:"Compliance matrix: every project crossed with every update criterion and every key result."}
    ]
  },
  ceara: {
    titulo: "Painel de desenvolvimento dos municípios do Ceará",
    tituloEn: "Development dashboard for the municipalities of Ceará",
    nota: "Capturas reais do painel. Nomes de municípios e valores cobertos.",
    notaEn: "Real dashboard screenshots. Municipality names and figures masked.",
    pasta: "assets/img/projetos/ceara/",
    itens: [
      {src:"ceara-14-gap-dimensao.png", cap:"Distância até a referência nas seis dimensões: governança, competências, relação com o cidadão, privacidade, infraestrutura e soluções digitais.", capEn:"Gap to the benchmark across the six dimensions: governance, skills, citizen relations, privacy, infrastructure and digital solutions."},
      {src:"ceara-12-gap-tema.png", cap:"Distância até a referência agrupada por tema de protocolo: o que já avançou e o quanto ainda falta.", capEn:"Gap to the benchmark grouped by protocol theme: what has advanced and how much is still missing."},
      {src:"ceara-13-ranking-municipios.png", cap:"Ranking por score global, salto de complexidade e quantidade de dimensões e protocolos com gap.", capEn:"Ranking by overall score, complexity jump and number of dimensions and protocols with gaps."},
      {src:"ceara-11-matriz-maturidade.png", cap:"Matriz de maturidade: cada prefeitura posicionada entre maturidade inicial, intermediária e aprimorada.", capEn:"Maturity matrix: each city hall placed between initial, intermediate and advanced maturity."},
      {src:"ceara-10-produtos-piloto.png", cap:"Evolução física e financeira do programa piloto, produto a produto, contra a linha de base.", capEn:"Physical and financial progress of the pilot program, product by product, against the baseline."},
      {src:"ceara-09-adesao-protocolos.png", cap:"Adesão dos municípios a cada protocolo, do piloto ao encerramento.", capEn:"Municipal adherence to each protocol, from the pilot to closing."},
      {src:"ceara-07-detalhamento-projetos.png", cap:"Execução por município e protocolo, com status, avanço realizado, SPI e farol.", capEn:"Execution by municipality and protocol, with status, actual progress, SPI and traffic light."},
      {src:"ceara-08-gestao-riscos.png", cap:"Registro de riscos com probabilidade, impacto e score: 398 riscos registrados, 68 deles críticos.", capEn:"Risk register with probability, impact and score: 398 risks logged, 68 of them critical."},
      {src:"ceara-06-conformidade.png", cap:"Cumprimento de prazos, cumprimento de metas e não conformidades, lado a lado por protocolo.", capEn:"Deadline compliance, target compliance and non-conformities, side by side by protocol."},
      {src:"ceara-04-conformidade-popup.png", cap:"Conformidade por protocolo, com drill-down para a lista de municípios que estão abaixo da meta.", capEn:"Compliance by protocol, with drill-down into the list of municipalities below target."},
      {src:"ceara-05-gateway-evidencias.png", cap:"Gateway de evidências: cada entrega exigida com upload, status e homologação pelo comitê.", capEn:"Evidence gateway: each required deliverable with upload, status and approval by the committee."},
      {src:"ceara-01-sumario-resultados.png", cap:"Sumário de resultados: evolução do ICP agregado contra a meta, desempenho por protocolo de ação e os indicadores de farol.", capEn:"Results summary: aggregate ICP trend against the target, performance by action protocol and the traffic-light indicators."},
      {src:"ceara-03-indicadores-colapsado.png", cap:"Árvore metrológica do ICP: doze protocolos com tipo de composição, número de prefeituras aderentes e progresso de cada um.", capEn:"ICP metric tree: twelve protocols with composition type, number of adhering city halls and the progress of each."}
    ]
  }
};

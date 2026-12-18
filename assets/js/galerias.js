// Conteúdo das galerias em pop-up. Só dados: o comportamento está em galeria.js.
// Para criar uma galeria nova, acrescente uma chave aqui e um botão
// <button class="repo lb-open" type="button" data-galeria="SUA_CHAVE"> no card do projeto.
window.GALERIAS = {
  energia: {
    titulo: "Gestão de projetos em empresas de energia",
    nota: "Capturas reais do painel. Nome do cliente, pessoas e valores cobertos.",
    pasta: "assets/img/projetos/energia/",
    itens: [
      {src:"painel-01-visao-geral.png", cap:"Visão geral da carteira: projetos por estágio, avanço físico e financeiro, status de cronograma e de orçamento, e um painel de insights com prazo médio de partida e média de rebaselines."},
      {src:"painel-02-obrigacao-regulatoria.png", cap:"Obrigação regulatória: saldos das contas contábeis ao longo do tempo, investimentos contratados e em prospecção, e simulações de cenário sobre a receita operacional líquida."},
      {src:"painel-03-status-report-lista.png", cap:"Carteira completa com SPI, CPI e variação contra a linha de base, para achar em segundos o projeto que saiu da rota."},
      {src:"painel-04-status-report-detalhe.png", cap:"Drill-down de um projeto: riscos, plano de ação com prazo, nove indicadores comparados à baseline e a curva S de avanço físico."},
      {src:"painel-05-operacional.png", cap:"Pendências administrativas, financeiras, regulatórias e de resultados-chave, cada uma com operação, responsável e prazo."},
      {src:"painel-06-checklist.png", cap:"Matriz de conformidade: cada projeto cruzado com cada critério de atualização e cada resultado-chave."}
    ]
  },
  ceara: {
    titulo: "Painel de desenvolvimento dos municípios do Ceará",
    nota: "Capturas reais do painel. Nomes de municípios e valores cobertos.",
    pasta: "assets/img/projetos/ceara/",
    itens: [
      {src:"ceara-14-gap-dimensao.png", cap:"Distância até a referência nas seis dimensões: governança, competências, relação com o cidadão, privacidade, infraestrutura e soluções digitais."},
      {src:"ceara-12-gap-tema.png", cap:"Distância até a referência agrupada por tema de protocolo: o que já avançou e o quanto ainda falta."},
      {src:"ceara-13-ranking-municipios.png", cap:"Ranking por score global, salto de complexidade e quantidade de dimensões e protocolos com gap."},
      {src:"ceara-11-matriz-maturidade.png", cap:"Matriz de maturidade: cada prefeitura posicionada entre maturidade inicial, intermediária e aprimorada."},
      {src:"ceara-10-produtos-piloto.png", cap:"Evolução física e financeira do programa piloto, produto a produto, contra a linha de base."},
      {src:"ceara-09-adesao-protocolos.png", cap:"Adesão dos municípios a cada protocolo, do piloto ao encerramento."},
      {src:"ceara-07-detalhamento-projetos.png", cap:"Execução por município e protocolo, com status, avanço realizado, SPI e farol."},
      {src:"ceara-08-gestao-riscos.png", cap:"Registro de riscos com probabilidade, impacto e score: 398 riscos registrados, 68 deles críticos."},
      {src:"ceara-06-conformidade.png", cap:"Cumprimento de prazos, cumprimento de metas e não conformidades, lado a lado por protocolo."},
      {src:"ceara-04-conformidade-popup.png", cap:"Conformidade por protocolo, com drill-down para a lista de municípios que estão abaixo da meta."},
      {src:"ceara-05-gateway-evidencias.png", cap:"Gateway de evidências: cada entrega exigida com upload, status e homologação pelo comitê."},
      {src:"ceara-01-sumario-resultados.png", cap:"Sumário de resultados: evolução do ICP agregado contra a meta, desempenho por protocolo de ação e os indicadores de farol."},
      {src:"ceara-03-indicadores-colapsado.png", cap:"Árvore metrológica do ICP: doze protocolos com tipo de composição, número de prefeituras aderentes e progresso de cada um."}
    ]
  }
};

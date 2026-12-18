# Portfólio — Lucas Menezes

Site estático de uma página. Sem build, sem dependência externa: é só HTML, CSS, JS e as fontes.

## Estrutura

```
index.html                         a página (só marcação)
netlify.toml                       publicação, cache e redirecionamento do link antigo do currículo
assets/
  css/
    base.css                       fontes, tokens de cor e tipografia, reset, botões
    secoes.css                     cada seção da página, na ordem em que aparece
    galeria.css                    galeria em pop-up
  js/
    projetos.js                    abre e fecha os projetos recolhíveis
    galerias.js                    conteúdo das galerias (títulos, legendas, imagens)
    galeria.js                     comportamento da galeria em pop-up
  fonts/                           Libre Franklin + Source Serif 4 (116 KB)
  img/
    hero/sigma-cromo.webp          símbolo do herói (somatório com integral)
    perfil/lucas-menezes.jpg       foto da seção "Sobre"
    projetos/energia/              capturas do painel de energia, com os dados cobertos
    projetos/ceara/                capturas do painel do Ceará, com os dados cobertos
  docs/curriculo-lucas-menezes.pdf currículo para download
tests/
  test_site.py                     confere caminhos, âncoras, ids e galerias
```

## Testes

Sem dependências, só Python:

```
python -m unittest discover tests
```

Confere que todo arquivo citado no HTML, no CSS e nas galerias existe, que as âncoras e os
`aria-controls` apontam para ids reais e que nenhuma captura sem tarja está na pasta.
Rode antes de cada push: renomear ou mover uma imagem é o jeito mais fácil de quebrar o site.

## Ver localmente

```
python -m http.server 8765 --bind 127.0.0.1
```

e abra http://127.0.0.1:8765. Abrir o `index.html` direto do disco também funciona, mas o
formulário só funciona no Netlify.

## Direção visual

- **Tinta** `#14273C`, o azul do fundo da foto, nos fundos escuros e no texto.
- **Marcador** `#E8A93A`, a cor de quem grifa o resultado num relatório. É a única cor de ação:
  botões, o título do projeto aberto e a linha "Resultado" de cada projeto.
- O resumo do herói é uma tabela no formato de artigo estatístico (filete grosso em cima e
  embaixo, fino abaixo do cabeçalho), no lugar de cartões com números grandes.
- O único movimento automático é a entrada do somatório no herói.

Os tokens ficam no topo de `assets/css/base.css`.

## Publicar no Netlify

**Opção rápida:** arraste esta pasta em https://app.netlify.com/drop

**Opção com GitHub (recomendada):** suba esta pasta num repositório e conecte em
Netlify > Add new site > Import an existing project. O `netlify.toml` já define a
configuração, então é só confirmar. A partir daí, todo push na `main` republica sozinho.

### Atenção com o histórico do git

O histórico é permanente. Uma captura de painel **sem tarja** que entre num commit
continua recuperável depois, mesmo apagada em commits seguintes. O `.gitignore` já
bloqueia uma pasta `originais/` e arquivos com sufixo `-original` — guarde os prints
brutos lá, ou fora do repositório. O teste `test_nenhum_print_sem_tarja_no_projeto`
falha se um deles aparecer na pasta.

## Formulário

O formulário de contato usa Netlify Forms (`data-netlify="true"`). Funciona automaticamente
assim que o site estiver no Netlify — as mensagens aparecem em Site configuration > Forms.
Não funciona abrindo o arquivo local no navegador.

## Galeria em pop-up

O botão "Ver painéis" nos projetos abre uma galeria sem biblioteca externa.
Para criar outra galeria:

1. Crie uma pasta em `assets/img/projetos/SUA_CHAVE/` e coloque as imagens nela
2. Em `assets/js/galerias.js`, acrescente um bloco novo no mesmo formato do `energia`,
   com `pasta: "assets/img/projetos/SUA_CHAVE/"`
3. No card do projeto, no `index.html`, adicione o botão:
   `<button class="repo lb-open" type="button" data-galeria="SUA_CHAVE">Ver painéis</button>`
4. Rode os testes: eles avisam se alguma imagem ficou com o nome errado

As imagens só são baixadas quando a galeria abre, então acrescentar galerias não deixa a
página inicial mais pesada.

# Portfólio — Lucas Menezes

Site estático de uma página. Sem build: é só HTML, CSS, JS e as fontes. As duas bibliotecas de fora
(three.js e Lenis) ficam copiadas dentro do site, então nada é carregado de outro domínio.

## Estrutura

```
netlify.toml                       publicação, cache, cabeçalhos de segurança e redirecionamento
public/                            o site: só esta pasta vai para o ar
 index.html                        a página (só marcação)
 en.html                           a mesma página em inglês (abre também em /en)
 assets/
  css/
    base.css                       fontes, tokens de cor e tipografia, reset, botões
    secoes.css                     cada seção da página, na ordem em que aparece
    galeria.css                    galeria em pop-up
    movimento.css                  revelações, grifo, Tabela 1 e barra do topo (só com movimento)
  js/
    inicio.js                      no <head>: marca a página para as revelações, sem piscar
    movimento.js                   rolagem suave, revelações, contadores; carrega o 3D depois
    heroi3d.js                     o Σ e a integral em pontos de luz (three.js + shaders)
    superficie3d.js                projetos: superfície de normais que vira núcleo com fontes de dados, pela rolagem
    menu.js                        menu lateral do celular
    projetos.js                    abre e fecha os projetos recolhíveis
    galerias.js                    conteúdo das galerias (títulos, legendas, imagens)
    galeria.js                     comportamento da galeria em pop-up
  fonts/                           Libre Franklin + Source Serif 4 (116 KB)
  img/
    hero/sigma-cromo.webp          símbolo do herói; reserva quando o 3D não roda
    hero/sigma-camada.webp         camadas do Σ e da integral: o 3D tira delas a posição
    hero/integral-camada.webp      e a cor de cada ponto
    perfil/lucas-menezes.jpg       foto da seção "Sobre"
    projetos/energia/              capturas do painel de energia, com os dados cobertos
    projetos/ceara/                capturas do painel do Ceará, com os dados cobertos
  docs/curriculo-lucas-menezes.pdf currículo para download (página em português)
  docs/resume-lucas-menezes.pdf    currículo em inglês (página em inglês)
tests/
  test_site.py                     confere caminhos, âncoras, ids, galerias, segurança e publicação
.claude/skills/                    skills do Claude usadas no projeto (fora do site publicado)
```

README, testes, `.claude/`, `.git` e `.venv` ficam fora de `public/` de propósito: o que está
fora dessa pasta nunca é publicado.

## Testes

Sem dependências, só Python:

```
python -m unittest discover tests
```

Confere que todo arquivo citado no HTML, no CSS e nas galerias existe, que as âncoras e os
`aria-controls` apontam para ids reais, que nenhuma captura sem tarja está na pasta, que os
cabeçalhos de segurança cobrem o site inteiro e que `public/` só tem arquivos do site.
Rode antes de cada push: renomear ou mover uma imagem é o jeito mais fácil de quebrar o site.

## Ver localmente

```
python -m http.server 8765 --bind 127.0.0.1 --directory public
```

e abra http://127.0.0.1:8765. Abrir o `public/index.html` direto do disco também funciona, mas o
formulário só funciona no Netlify.

## Direção visual

- **Tinta** `#14273C`, o azul do fundo da foto, nos fundos escuros e no texto.
- **Marcador** `#E8A93A`, a cor de quem grifa o resultado num relatório. É a única cor de ação:
  botões, o título do projeto aberto e a linha "Resultado" de cada projeto.
- O resumo do herói é uma tabela no formato de artigo estatístico (filete grosso em cima e
  embaixo, fino abaixo do cabeçalho), no lugar de cartões com números grandes.
- O movimento segue o roteiro em `ROTEIRO-VISUAL.md` (feitos: fundação, herói 3D e a superfície estatística dos projetos, no escuro).
  Com "movimento reduzido" no sistema, nada se mexe e o herói mostra a imagem em cromo.

Os tokens ficam no topo de `public/assets/css/base.css`.

## Bibliotecas de fora

Copiadas do registro oficial do npm para `public/assets/js/vendor/`, com a licença (MIT) ao lado:

| Biblioteca | Versão | Arquivos | Para quê |
|---|---|---|---|
| three.js | 0.187.0 | `three.module.js`, `three.core.js` | o símbolo 3D do herói |
| Lenis | 1.3.32 | `lenis.min.js` | rolagem suave |

Para atualizar: `npm pack three@VERSAO lenis@VERSAO` numa pasta temporária, extraia e copie os
mesmos arquivos. O three.js é carregado só depois do texto da página (cerca de 420 KB comprimidos).

## Publicar no Netlify

Pelo GitHub: conecte o repositório em Netlify > Add new site > Import an existing project.
O `netlify.toml` já define a pasta publicada (`public`), os cabeçalhos e o cache, então é só
confirmar. A partir daí, todo push na `main` republica sozinho.

Não publique arrastando a pasta no Netlify Drop: assim o `netlify.toml` não vale, e o site
sobe sem os cabeçalhos de segurança.

## Segurança

Os cabeçalhos ficam no `netlify.toml`, na regra `/*`, com um comentário para cada um:
Content-Security-Policy (só conteúdo do próprio site), proteção contra moldura, Permissions-Policy,
HSTS, nosniff e Referrer-Policy. Se entrar algo de fora (analytics, vídeo, fonte do Google), o
domínio precisa entrar na Content-Security-Policy, senão o navegador bloqueia.

Para conferir o site publicado: cole o endereço em https://securityheaders.com.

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

1. Crie uma pasta em `public/assets/img/projetos/SUA_CHAVE/` e coloque as imagens nela
2. Em `public/assets/js/galerias.js`, acrescente um bloco novo no mesmo formato do `energia`,
   com `pasta: "assets/img/projetos/SUA_CHAVE/"`
3. No card do projeto, no `public/index.html`, adicione o botão:
   `<button class="repo lb-open" type="button" data-galeria="SUA_CHAVE">Ver painéis</button>`
4. Rode os testes: eles avisam se alguma imagem ficou com o nome errado

As imagens só são baixadas quando a galeria abre, então acrescentar galerias não deixa a
página inicial mais pesada.

## Duas línguas

O site existe em português (`public/index.html`) e em inglês (`public/en.html`), com um
seletor PT/EN discreto na barra do topo. São duas páginas estáticas com a mesma estrutura:
**toda mudança de conteúdo (currículo, projeto novo) precisa entrar nas duas**. Os testes
avisam se uma página tiver um id, link, galeria ou campo de formulário que a outra não tem.

As legendas das galerias em inglês ficam em `assets/js/galerias.js`, nos campos que
terminam em `En` (`tituloEn`, `notaEn`, `capEn`). O currículo tem um PDF por idioma: a página em
português baixa `curriculo-lucas-menezes.pdf` e a em inglês, `resume-lucas-menezes.pdf`.
Ao atualizar o currículo, troque os dois. Um teste confere que cada página aponta para o seu.

## Ícones e imagem de compartilhamento

- `public/favicon.svg` é a fonte: um Σ âmbar sobre a tinta azul. Dele saem `favicon.ico`
  (16, 32 e 48 px), `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (180 px) e
  `icon-192.png`/`icon-512.png` (do `site.webmanifest`).
- `public/assets/img/og/og-image.jpg` e `og-image-en.jpg` (1200x630) são as prévias de
  quando o link é compartilhado (WhatsApp, LinkedIn, X). As tags `og:image`, `og:url`
  e `twitter:image` usam o endereço completo do site: se o domínio mudar, troque nas duas páginas.


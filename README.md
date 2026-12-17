# Portfólio — Lucas Menezes

Site estático de uma página. Sem build, sem dependência externa: é só HTML, CSS e as fontes.

## Estrutura

```
index.html                      página inteira (HTML + CSS num arquivo só)
netlify.toml                    configuração de publicação e cache
sigma-cromo.webp                símbolo do herói (somatório com integral)
curriculo-lucas-menezes.pdf     currículo para download
lucas-menezes.jpg               foto da seção "Sobre"
painel-01..06-*.png             capturas do painel de energia, com os dados cobertos
fonts/                          Libre Franklin + Source Serif 4 (116 KB)
```

## Pronto para publicar

Nada pendente: WhatsApp, foto e currículo em PDF já estão no lugar.

## Publicar no Netlify

**Opção rápida:** arraste esta pasta em https://app.netlify.com/drop

**Opção com GitHub (recomendada):** suba esta pasta num repositório e conecte em
Netlify > Add new site > Import an existing project. O `netlify.toml` já define a
configuração, então é só confirmar. A partir daí, todo push na `main` republica sozinho.

### Atenção com o histórico do git

O histórico é permanente. Uma captura de painel **sem tarja** que entre num commit
continua recuperável depois, mesmo apagada em commits seguintes. O `.gitignore` já
bloqueia uma pasta `originais/` e arquivos com sufixo `-original` — guarde os prints
brutos lá, ou fora do repositório.

## Formulário

O formulário de contato usa Netlify Forms (`data-netlify="true"`). Funciona automaticamente
assim que o site estiver no Netlify — as mensagens aparecem em Site configuration > Forms.
Não funciona abrindo o arquivo local no navegador.

## Galeria em pop-up

O botão "Ver os painéis" no projeto de energia abre uma galeria sem biblioteca externa.
Para criar outra galeria (o painel do Ceará, por exemplo):

1. Coloque as imagens na raiz da pasta
2. No `index.html`, procure por `var GALERIAS` e acrescente um bloco novo, no mesmo formato
   do `energia`, com a sua chave
3. No card do projeto, adicione o botão:
   `<button class="repo lb-open" type="button" data-galeria="SUA_CHAVE">Ver os painéis</button>`

As imagens só são baixadas quando a galeria abre, então acrescentar galerias não deixa a
página inicial mais pesada.

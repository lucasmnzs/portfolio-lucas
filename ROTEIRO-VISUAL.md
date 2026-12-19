# Roteiro visual: do portfólio atual a um site de nível "estúdio"

Referências: os kits Hypha (LM-61) e Lumet (LM-22) da Lumette. Usamos as **técnicas** deles;
cena, código e texto continuam nossos. O conteúdo e a ordem das seções não mudam.

---

## 1. Avaliação do site atual

### O que já está forte (e fica)
- **O texto é muito bom.** Títulos curtos com tese ("O que eu resolvi, e o que mudou depois."),
  sem jargão vazio. Isso é o que mais falta em site bonito, e você já tem.
- **O conceito editorial:** a "Tabela 1" em formato de artigo estatístico e a cor "marcador" (o
  grifo do resultado num relatório). É uma identidade de verdade, não um template.
- **A engenharia:** site estático, sem dependência externa, CSP rígida, testes, acessível, rápido.
  Os kits de referência levam muito trabalho para chegar nesse nível de cuidado.

### O que separa o site das referências
| Ponto | Hoje | Nas referências |
|---|---|---|
| Símbolo Σ + ∫ | Imagem estática atrás do texto, coberta pelo título e pela tabela | O 3D é o protagonista, tem espaço próprio e reage ao visitante |
| Movimento | Só a entrada do símbolo; depois a página fica parada | Uma cena contínua que acompanha a rolagem do início ao fim |
| Ideia central | Σ + ∫ aparece só como decoração | Uma metáfora que o 3D "conta" capítulo a capítulo |
| Ritmo | Blocos claros empilhados com listas e muito texto do mesmo peso | Capítulos que alternam respiro, impacto e detalhe |
| Projetos | Acordeão de texto; os resultados (US$ 54 mi, ROI 39%) ficam escondidos | O número de impacto aparece primeiro e é animado |
| Trilha | Linha do tempo convencional | Cada etapa ganha ritmo próprio na rolagem |

---

## 2. A ideia central: "da soma à integral"

A soma de Riemann é **literalmente** a passagem de Σ para ∫: soma-se retângulos discretos e,
quando eles ficam finos o bastante, a soma vira a área sob uma curva contínua.

É a sua história em uma imagem matemática: **muitos dados soltos (Σ) viram uma leitura contínua
e confiável (∫), que vira decisão.** O 3D do site inteiro conta essa frase, como o Hypha conta
"a rede que conecta os dados".

**Material:** partículas de luz e um "cromo líquido" nas duas cores que você já usa (tinta
`#14273C` e marcador `#E8A93A`). É a mesma estética da imagem atual, só que viva.

---

## 3. Roteiro por capítulo (rolagem)

Um único canvas WebGL fica fixo atrás da página inteira e **nunca corta**: cada capítulo só muda
a forma da mesma nuvem de partículas, guiada pela posição da rolagem.

### Capítulo 0: abertura (0 a 2,5 s, sem rolar)
1. Tela escura. Uns 3.000 pontos de luz aparecem espalhados, como uma nuvem de dados.
2. Os pontos se organizam: metade forma o **Σ** pela direita, metade forma a **∫** pela esquerda.
   É a montagem que você já tem, agora feita de dados.
3. O símbolo ganha a superfície de cromo (shader) com um reflexo que passa uma vez.
4. O texto entra **linha por linha, de baixo para cima, com máscara**: o cargo, depois o título.
5. A palavra **"evidência"** recebe um **grifo âmbar que se desenha** da esquerda para a direita,
   que é o "marcador" da sua identidade em movimento.

**Layout:** o símbolo sai de trás do texto e ganha a metade direita da tela. A Tabela 1 desce
para a faixa abaixo do herói. Nada mais cobre o protagonista.

**Interação:** o mouse "perturba" os pontos perto dele (como um outlier), e eles voltam ao lugar.
O símbolo gira levemente, seguindo o cursor.

### Capítulo 1: Tabela 1 e ferramentas
- O símbolo se desfaz de leve em **retângulos de Riemann** finos atrás da tabela.
- Os números da tabela **contam de 0 até o valor** (7+, 25+, 7) quando entram na tela, e os
  filetes da tabela se desenham.
- As ferramentas entram em cascata, uma coluna de cada vez.

### Capítulo 2: Atuação ("Três frentes, um objetivo")
- **Agrupamento literal:** a nuvem de pontos se separa em **três clusters**, um atrás de cada
  frente (painéis, modelagem, engenharia).
- Seção travada (pin): o título fica parado enquanto as três frentes entram uma a uma. Quando
  uma frente está ativa, o cluster dela acende em âmbar.
- As listas viram tópicos curtos que entram com um atraso pequeno entre si.

### Capítulo 3: Projetos ("O que eu resolvi, e o que mudou depois")
- Os pontos formam um **gráfico de dispersão com uma reta de regressão que se desenha**.
- **Cada projeto passa a abrir pelo resultado:** o número grande (US$ 54 mi, ROI 39%, 2× a taxa
  base) conta para cima, e o problema e a abordagem vêm em seguida.
- No desktop, a lista vira uma coluna travada com o título enquanto os cards de projeto passam ao
  lado. Ao entrar em um card, a reta 3D se ajusta, como um modelo sendo treinado.
- "Ver painéis" continua abrindo a galeria atual, agora com transição de zoom saindo do card.

### Capítulo 4: Sobre ("Comecei pela estatística e fui parar na sala de decisão")
- Os pontos fazem um **passeio aleatório** que converge para um ponto: o caminho que "foi parar".
- A foto entra com revelação por máscara (de baixo para cima) e um leve parallax.
- Os parágrafos entram um a um.

### Capítulo 5: Trilha ("Sete anos, uma direção")
- **O momento-chave:** os pontos viram **7 retângulos de Riemann**, um por ano. Conforme a
  rolagem desce pela trilha, os retângulos se dividem (14, 28, 56...) até virarem **uma curva
  contínua: a integral.** É a frase "sete anos, uma direção" em matemática.
- A linha do tempo se desenha acompanhando a rolagem, e cada cargo acende quando a linha passa.

### Capítulo 6: Contato ("Me conta o problema")
- A curva se fecha e os pontos voltam a formar o **Σ + ∫**, agora pequeno e calmo: o fim
  responde à abertura.
- O título entra palavra por palavra. Os campos do formulário ganham foco com uma linha âmbar.
- Um clique em qualquer lugar manda uma onda de luz pela nuvem (detalhe lúdico, como no Hypha).

### Recursos que valem para o site todo
- **Rolagem suave** (Lenis), que é o que dá a sensação "manteiga" das referências.
- **Revelação de texto por máscara** em todos os títulos (linhas de baixo para cima).
- **Contadores** em todo número de impacto.
- **Barra superior** que encolhe ao rolar e mostra em âmbar o capítulo atual.
- **Ritmo claro e escuro com transição:** o fundo muda de cor gradualmente entre capítulos, em
  vez do corte seco atual.

---

## 4. Decisões técnicas

| Decisão | Escolha | Por quê |
|---|---|---|
| Build | **Continua sem build** (HTML, CSS e JS em módulos ES) | Mantém Netlify, testes e a simplicidade de hoje |
| 3D | **three.js** copiado para `assets/js/vendor/` | Mantém a CSP "só do próprio site" sem mudar nada |
| Rolagem | **Lenis** + um controlador de rolagem nosso, sem GSAP | Pouco código, sem dependência pesada |
| Fontes | As atuais (Libre Franklin + Source Serif 4) | Já são a identidade. Talvez um peso extra para os números |
| Peso | Meta de menos de 250 KB de JS comprimido no total | Abertura rápida, inclusive no celular |

### Robustez (o que torna o resultado profissional)
- **3 níveis de qualidade** (por exemplo 3.000, 1.800 e 800 partículas) e um "governador" que reduz
  a qualidade se os quadros ficarem lentos.
- **Celular:** layout próprio, menos partículas e nada travado na rolagem (os capítulos só empilham).
- **Movimento reduzido:** sem animação automática. O 3D só acompanha a rolagem, devagar.
- **Sem WebGL:** volta a imagem `sigma-cromo.webp` atual, com todo o conteúdo e todas as
  revelações de texto.
- **Testes:** os testes atuais continuam passando, e entram testes para os arquivos novos.

---

## 5. Fases de execução

Cada fase termina com o site funcionando, para você ver e opinar antes da seguinte.

| Fase | Entrega | Você revisa |
|---|---|---|
| **1. Fundação** | Lenis, sistema de revelação de texto, contadores, grifo animado, novo layout do herói | Ritmo e sensação da rolagem e do texto |
| **2. Herói 3D** | Σ + ∫ em partículas com montagem, cromo e interação com o mouse, além do fallback | O protagonista: cor, brilho, velocidade |
| **3. Capítulos** | A nuvem muda de forma por seção (Riemann, clusters, regressão, passeio, integral) | A narrativa inteira de ponta a ponta |
| **4. Projetos** | Cards abrindo pelo resultado, layout travado, transição para a galeria | Hierarquia da informação |
| **5. Acabamento** | Níveis de qualidade, celular, movimento reduzido, testes, desempenho | No seu celular e no seu PC |

**Sugestão:** começar pelas fases 1 e 2 juntas. É onde está o "uau" da primeira impressão, e já
valida a estética do 3D antes de construirmos os capítulos em cima dela.

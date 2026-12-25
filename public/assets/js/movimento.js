// Movimento da página: rolagem suave, revelação de textos e blocos, contadores,
// barra do topo e, por último, o símbolo 3D do herói (heroi3d.js, carregado à parte
// para não atrasar o texto).
//
// Com "movimento reduzido" nada disso roda: a página aparece inteira e parada, e o
// herói mostra a imagem do símbolo. inicio.js já decidiu isso antes do primeiro desenho.

const raiz = document.documentElement;
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- rolagem suave ---------- */
let lenis = null;
if (!reduzido && window.Lenis) {
  // Inércia: cada giro da roda soma ao destino, e a página corre atrás dele perdendo
  // velocidade aos poucos (lerp baixo = mais peso e um deslize mais longo depois que a
  // roda para). No toque, fica a rolagem nativa do aparelho, que já tem inércia própria.
  lenis = new window.Lenis({ autoRaf: true, lerp: 0.055, wheelMultiplier: 1.05, smoothWheel: true });

  // Âncoras internas também deslizam, descontando a barra do topo
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const alvo = id === "#top" ? 0 : document.querySelector(id);
    if (alvo === null) return;
    e.preventDefault();
    lenis.scrollTo(alvo, { offset: alvo === 0 ? 0 : -64, duration: 1.4, force: true });
    history.replaceState(null, "", id);
  });

  // Menu do celular e galeria abertos: a página de trás para de rolar
  const lb = document.getElementById("lb");
  const travar = () => {
    const parado = document.body.classList.contains("trava-rolagem") || (lb && lb.classList.contains("is-open"));
    parado ? lenis.stop() : lenis.start();
  };
  new MutationObserver(travar).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if (lb) new MutationObserver(travar).observe(lb, { attributes: true, attributeFilter: ["class"] });
}

/* ---------- títulos que sobem linha por linha ---------- */
// Cada palavra vai para dentro de uma "janela" (overflow escondido) e sobe de baixo.
// As palavras de uma mesma linha sobem juntas; cada linha um pouco depois da anterior.
function partirEmPalavras(el) {
  const nos = [...el.childNodes];
  el.textContent = "";
  for (const no of nos) {
    if (no.nodeType === Node.TEXT_NODE) {
      for (const parte of no.textContent.split(/(\s+)/)) {
        if (!parte) continue;
        if (/^\s+$/.test(parte)) { el.append(" "); continue; }
        el.append(janela(document.createTextNode(parte)));
      }
    } else if (no.nodeName === "BR") {
      el.append(no);
    } else {
      el.append(janela(no));          // ex.: o grifo em "evidência" sobe inteiro
    }
  }
  numerarLinhas(el);
}
function janela(conteudo) {
  const fora = document.createElement("span");
  const dentro = document.createElement("span");
  fora.className = "pal"; dentro.className = "pal-in";
  dentro.append(conteudo); fora.append(dentro);
  return fora;
}
function numerarLinhas(el) {
  let topo = null, linha = -1;
  for (const p of el.querySelectorAll(".pal")) {
    const t = Math.round(p.offsetTop);
    if (topo === null || Math.abs(t - topo) > 4) { topo = t; linha++; }
    p.style.setProperty("--linha", linha);
  }
}

/* ---------- o que é revelado ---------- */
// Títulos: palavra por palavra. Blocos: sobem e aparecem. Irmãos que entram juntos
// na tela saem em cascata (--d).
const TITULOS = ".hero h1, .sec-head h2, .about-grid h2";
const BLOCOS = [
  ".hero .papel", ".hero .lede", ".cta-row", ".hero-dados",
  ".ferramentas dl > div",
  ".sec-head p", ".svc > div", ".proj-item",
  ".portrait", ".about-grid p",
  ".fig", ".tl-item", ".cv-box", ".edu",
  ".ct-grid form > label", ".ct-grid form > button", ".direct a", ".local",
  ".rodape-cta > *", ".rodape-gigante",
].join(",");

if (!reduzido) {
  document.querySelectorAll(TITULOS).forEach((h) => { partirEmPalavras(h); h.dataset.rv = "titulo"; });
  document.querySelectorAll(BLOCOS).forEach((b) => { b.dataset.rv = "bloco"; });

  // Herói: sequência própria ao abrir a página, sem esperar a rolagem
  const sequencia = [[".hero .papel", 0.15], [".hero h1", 0.3], [".hero .lede", 0.95], [".cta-row", 1.15]];
  for (const [sel, atraso] of sequencia) {
    const el = document.querySelector(sel);
    if (!el) continue;
    el.dataset.rvHeroi = "";
    el.style.setProperty("--d", atraso + "s");
  }

  // Recalcula as linhas se a largura mudar antes de o título aparecer
  let largura = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === largura) return;
    largura = innerWidth;
    document.querySelectorAll('[data-rv="titulo"]:not(.visto)').forEach(numerarLinhas);
  });

  const obs = new IntersectionObserver((entradas) => {
    const novos = entradas.filter((e) => e.isIntersecting).map((e) => e.target);
    novos.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top
                      || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    novos.forEach((el, i) => {
      if (!("rvHeroi" in el.dataset)) el.style.setProperty("--d", Math.min(i * 0.05, 0.25) + "s");
      el.classList.add("visto");
      obs.unobserve(el);
      if (el.classList.contains("hero-dados")) contar(el);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  // Avisa inicio.js já (mesmo com a aba em segundo plano, onde os quadros param) e
  // começa a observar dois quadros depois do primeiro desenho, para a entrada animar
  raiz.classList.add("mov-pronto");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll("[data-rv]").forEach((el) => obs.observe(el));
  }));
}

/* ---------- contadores da Tabela 1 ---------- */
function contar(tabela) {
  tabela.querySelectorAll(".num[data-conta]").forEach((n, i) => {
    const fim = Number(n.dataset.conta), dur = 1600, atraso = 350 + i * 160;
    let t0 = null;
    n.textContent = "0";
    const passo = (t) => {
      if (t0 === null) t0 = t + atraso;
      const p = Math.min(Math.max((t - t0) / dur, 0), 1);
      const suave = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);   // desacelera no fim
      n.textContent = String(Math.round(fim * suave));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}

/* ---------- barra do topo ---------- */
// Escurece depois do herói, some ao descer e volta ao subir (sempre visível no topo),
// e grifa em âmbar a seção em que a pessoa está. Com o menu do celular aberto ou o foco
// do teclado dentro dela, a barra não some.
const barra = document.querySelector(".topbar");
let ultimoY = scrollY, rolandoAte = 0;
const rolou = () => {
  const y = scrollY, delta = y - ultimoY;
  barra.classList.toggle("rolou", y > 40);
  const presa = barra.classList.contains("menu-aberto") || !!barra.querySelector(":focus-visible");
  if (y < 90 || presa || delta < -4) barra.classList.remove("escondida");
  else if (delta > 6) barra.classList.add("escondida");
  if (Math.abs(delta) > 4 || y < 90) ultimoY = y;

  // Barra de rolagem do computador: acende enquanto a página corre e apaga parada
  raiz.classList.add("rolando");
  clearTimeout(rolandoAte);
  rolandoAte = setTimeout(() => raiz.classList.remove("rolando"), 900);
};
addEventListener("scroll", rolou, { passive: true });
barra.addEventListener("focusin", () => { if (barra.querySelector(":focus-visible")) barra.classList.remove("escondida"); });
rolou();

const links = new Map([...document.querySelectorAll(".navlinks a[href^='#']")]
  .map((a) => [a.getAttribute("href").slice(1), a]));
const obsSecao = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    const a = links.get(e.target.id);
    if (a && e.isIntersecting) {
      links.forEach((l) => l.classList.remove("ativo"));
      a.classList.add("ativo");
    }
  }
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((_, id) => { const s = document.getElementById(id); if (s) obsSecao.observe(s); });

/* ---------- superfície 3D dos projetos ---------- */
// Carrega quando a seção está a uma tela e meia de distância. Com movimento reduzido,
// a superfície aparece já formada e parada.
const projetos = document.getElementById("projetos");
if (projetos) {
  const obsProj = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obsProj.disconnect();
    import("./superficie3d.js")
      .then((m) => m.iniciarSuperficie3D({ reduzido }))
      .catch((erro) => {
        console.warn("Superfície 3D indisponível:", erro);
        projetos.classList.add("sem-superficie");
      });
  }, { rootMargin: "150% 0px" });
  obsProj.observe(projetos);
}

/* ---------- símbolo 3D ---------- */
// Só depois do texto: a biblioteca 3D é pesada e não pode atrasar a primeira leitura.
if (!reduzido) {
  const iniciar = () => import("./heroi3d.js")
    .then((m) => m.iniciarHeroi3D({ lenis }))
    .catch((erro) => {
      console.warn("Símbolo 3D indisponível, fica a imagem:", erro);
      raiz.classList.add("sem-3d");
    });
  if (document.readyState === "complete") iniciar();
  else addEventListener("load", iniciar, { once: true });
}

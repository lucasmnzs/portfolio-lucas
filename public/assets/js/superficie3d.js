// A cena da seção "Projetos", em duas formas feitas dos mesmos pontos de luz:
//
//   1. a superfície: linhas sobre um plano, com picos que são a densidade de uma
//      mistura de normais bivariadas (estatística em 3D)
//   2. o núcleo: uma esfera de anéis no centro e seis fontes de dados (blocos de vidro
//      com ícones) ligadas a ela por feixes de fios por onde os dados correm
//
// Roteiro, guiado pela rolagem enquanto a cena fica presa na tela:
//   chegada        os pontos vêm espalhados numa nuvem e se juntam no plano; as linhas
//                  acendem quando eles pousam
//   picos          o plano se distorce e as normais sobem; o topo acende em âmbar
//   transformação  as mesmas linhas se soltam do plano: umas viram anéis do núcleo,
//                  outras viram os fios que saem das fontes e entram nele
//   saída          as linhas sobem e somem na ordem em que chegaram
//
// O cursor levanta um pico pequeno na superfície. Com movimento reduzido, a superfície
// aparece já formada e parada.

import * as THREE from "./vendor/three.module.js";

const ICONES = ["banco", "tabela", "grafico", "codigo", "nuvem", "conversa"];

export function iniciarSuperficie3D({ reduzido = false } = {}) {
  const secao = document.getElementById("projetos");
  const canvas = secao && secao.querySelector(".proj-canvas");
  const palco = secao && secao.querySelector(".proj-palco");
  if (!canvas) return;
  if (!temWebGL2()) { secao.classList.add("sem-superficie"); return; }

  const estreito = () => innerWidth <= 900;
  const fraco = estreito() || (navigator.hardwareConcurrency || 4) <= 4;
  const LINHAS = fraco ? 36 : 48, PONTOS = fraco ? 96 : 150;
  const LARG = 3.8, PROF = 3.0;                     // tamanho do plano (x, z)
  const ESCALA_SUP = 0.75;                          // a superfície aparece 25% menor

  /* ---------- as seis fontes e o núcleo (forma 2) ---------- */
  const NUCLEO = new THREE.Vector3(0, 0.35, 0), RAIO_NUCLEO = 0.52;
  const FONTES = [
    new THREE.Vector3(-1.75, 0.6, -0.35), new THREE.Vector3(-1.45, -0.15, 0.7),
    new THREE.Vector3(-1.1, 1.2, 0.5),    new THREE.Vector3(1.7, 0.8, -0.25),
    new THREE.Vector3(1.35, -0.2, 0.6),   new THREE.Vector3(0.95, 1.25, 0.55),
  ];

  /* ---------- geometria ---------- */
  // Cada linha do plano já sabe o que vira na forma 2: anel do núcleo (3 de cada 8
  // linhas) ou fio de uma das fontes. Os pontos de uma linha seguem em ordem pelo anel
  // ou pelo fio, então as linhas que ligam os pontos viram anéis e fios contínuos.
  const n = LINHAS * PONTOS + 1;                    // +1: o farol
  const pos = new Float32Array(n * 3), aleat = new Float32Array(n * 4), forma = new Float32Array(n * 4);
  const sorteio = sorteador(11);
  const nAneis = Array.from({ length: LINHAS }, (_, l) => l % 8 < 3).filter(Boolean).length;
  let anel = 0, fio = 0;
  for (let l = 0; l < LINHAS; l++) {
    const z = (l / (LINHAS - 1) - 0.5) * PROF;
    const atraso = l / (LINHAS - 1);                 // as linhas do fundo caem primeiro
    const eAnel = l % 8 < 3;
    const lat = eAnel ? ((anel + 0.5) / nAneis - 0.5) * 2.5 : 0;
    const fonte = eAnel ? 0 : fio % FONTES.length;
    const giro = sorteio() * Math.PI * 2;
    for (let p = 0; p < PONTOS; p++) {
      const k = l * PONTOS + p;
      const s = p / (PONTOS - 1);
      pos.set([(s - 0.5) * LARG, 0, z], k * 3);
      aleat.set([atraso, sorteio(), sorteio(), 0], k * 4);
      forma.set(eAnel ? [0, lat, s * Math.PI * 2 + giro, 0] : [1, s * 0.995, giro, fonte], k * 4);
    }
    eAnel ? anel++ : fio++;
  }
  pos.set([-0.35, 0, -0.15], (n - 1) * 3);
  aleat.set([0.5, 0.5, 0.5, 1], (n - 1) * 4);         // tipo 1: farol
  forma.set([2, 0, 0, 0], (n - 1) * 4);

  const atrib = {
    position: new THREE.BufferAttribute(pos, 3),
    aAleat: new THREE.BufferAttribute(aleat, 4),
    aForma: new THREE.BufferAttribute(forma, 4),
  };
  const geoPontos = new THREE.BufferGeometry();
  const geoLinhas = new THREE.BufferGeometry();
  for (const [nome, a] of Object.entries(atrib)) { geoPontos.setAttribute(nome, a); geoLinhas.setAttribute(nome, a); }
  const idx = [];
  for (let l = 0; l < LINHAS; l++)
    for (let p = 0; p < PONTOS - 1; p++) idx.push(l * PONTOS + p, l * PONTOS + p + 1);
  geoLinhas.setIndex(idx);

  /* ---------- cena ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  let razao = Math.min(devicePixelRatio || 1, fraco ? 1.5 : 2);
  renderer.setPixelRatio(razao);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  const grupo = new THREE.Group();
  cena.add(grupo);

  const u = {
    uTempo: { value: 0 }, uForma: { value: reduzido ? 1 : 0 }, uPicos: { value: reduzido ? 1 : 0 },
    uTransforma: { value: 0 }, uDiluir: { value: 0 },
    uPixel: { value: razao }, uTamanho: { value: fraco ? 3.0 : 2.8 },
    uMouse: { value: new THREE.Vector2(99, 99) }, uMouseForca: { value: 0 }, uEhLinha: { value: 0 },
    uPoeira: { value: reduzido ? 1 : 0 },
    uRaioOrig: { value: new THREE.Vector3() }, uRaioDir: { value: new THREE.Vector3(0, 0, -1) }, uEmpurra: { value: 0 },
    uEscalaSup: { value: ESCALA_SUP },
    uNucleo: { value: NUCLEO }, uRaioNucleo: { value: RAIO_NUCLEO }, uFontes: { value: FONTES },
  };
  const base = { vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true,
                 depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending };
  const matPontos = new THREE.ShaderMaterial({ ...base, uniforms: u });
  const matLinhas = new THREE.ShaderMaterial({ ...base, uniforms: { ...u, uEhLinha: { value: 1 } } });
  const pontos = new THREE.Points(geoPontos, matPontos);
  const linhas = new THREE.LineSegments(geoLinhas, matLinhas);
  pontos.frustumCulled = linhas.frustumCulled = false;
  grupo.add(linhas, pontos);

  // Os blocos de vidro das fontes, cada um com seu ícone desenhado em canvas
  const blocos = FONTES.map((f, i) => {
    const mat = new THREE.SpriteMaterial({ map: texturaBloco(ICONES[i]), transparent: true,
                                           depthTest: false, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(mat);
    s.position.copy(f);
    s.scale.setScalar(0.36);
    s.renderOrder = 2;
    grupo.add(s);
    return s;
  });

  /* ---------- enquadramento ---------- */
  function enquadrar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // No computador o canvas vai da borda esquerda à direita da janela, mas a cena é
    // enquadrada como se ele começasse na coluna da direita: a câmera vê a coluna e o
    // resto da tela é só a continuação da mesma vista, por trás do texto.
    let quadroL = w, desloc = 0;
    if (!estreito()) {
      const rc = canvas.getBoundingClientRect(), rp = palco.getBoundingClientRect();
      if (rc.width && rp.width) {
        quadroL = Math.min(w, Math.max(1, rc.right - rp.left) * (w / rc.width));
        desloc = (rc.left - rp.left) * (w / rc.width);
      }
    }
    camera.aspect = quadroL / h;
    if (quadroL < w) camera.setViewOffset(quadroL, h, desloc, 0, w, h);
    else camera.clearViewOffset();
    // Vista de cima, a uns 36 graus, e afastada até o plano (girado na diagonal) caber
    const meiaLarg = 2.15, tg = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(5.6, meiaLarg / (tg * camera.aspect));
    const elev = THREE.MathUtils.degToRad(36);
    camera.position.set(0, dist * Math.sin(elev), dist * Math.cos(elev));
    camera.lookAt(0, 0.45, 0);
    camera.updateProjectionMatrix();
  }
  enquadrar();
  new ResizeObserver(enquadrar).observe(canvas);

  /* ---------- mouse: um pico pequeno onde o cursor passa ---------- */
  const alvo = new THREE.Vector2(), ndc = new THREE.Vector2(), ponto = new THREE.Vector3();
  const raio = new THREE.Raycaster(), chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const inversa = new THREE.Matrix4();
  let dentro = false, forca = 0, sobre = false, empurra = 0;
  secao.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    dentro = sobre = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
    if (!dentro) return;
    raio.setFromCamera(ndc, camera);
    if (raio.ray.intersectPlane(chao, ponto)) {
      ponto.applyMatrix4(inversa.copy(grupo.matrixWorld).invert());
      alvo.set(ponto.x / ESCALA_SUP, ponto.z / ESCALA_SUP);   // em coordenadas do plano
      if (Math.abs(alvo.x) > LARG / 2 || Math.abs(alvo.y) > PROF / 2) dentro = false;
    }
  });
  secao.addEventListener("pointerleave", () => { dentro = sobre = false; });

  /* ---------- rolagem → fases ---------- */
  let chegar = false;
  const DURACAO = 2.4;   // segundos da montagem: cada ponto voa ~1,5 s, em instantes diferentes
  const suave = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  function fases() {
    if (reduzido) return;
    const vh = innerHeight;
    if (estreito()) {
      // Celular: o palco não fica preso, então tudo acontece enquanto ele atravessa a tela
      const r = palco.getBoundingClientRect();
      const p = (vh - r.top) / (r.height + vh);
      u.uPoeira.value = suave(0.0, 0.15, p);
      if (p > 0.24) chegar = true; else if (p < 0.08) chegar = false;
      u.uTransforma.value = suave(0.34, 0.64, p);   // transformação lenta
      u.uDiluir.value = suave(0.68, 0.99, p);       // saída longa e calma
    } else {
      // Computador: "entrada" vai de 0 a 1 enquanto a seção sobe até o topo da tela;
      // "trecho" vai de 0 a 1 enquanto o palco fica preso (do topo da seção no topo
      // da tela até o fim da seção chegar ao fim da tela)
      const r = secao.getBoundingClientRect();
      const entrada = (vh - r.top) / vh;
      const trecho = -r.top / Math.max(r.height - vh, 1);
      // A poeira acende enquanto a seção entra. A montagem não segue a rolagem quadro a
      // quadro: ela dispara quando a seção passa de um ponto da tela e corre no próprio tempo,
      // como o símbolo do herói. Voltando bem para cima, a forma se desfaz em poeira de novo.
      u.uPoeira.value = suave(0.0, 0.4, entrada);
      if (entrada > 0.6) chegar = true; else if (entrada < 0.2) chegar = false;
      // A transformação ocupa metade do trecho preso (o dobro de antes)
      u.uTransforma.value = suave(0.18, 0.6, trecho);
      // A saída ocupa o último terço do trecho (antes era um quinto), e os pontos sobem menos:
      // o núcleo se desfaz devagar em vez de disparar para cima
      u.uDiluir.value = suave(0.66, 1.0, trecho);
    }
  }

  /* ---------- laço ---------- */
  let visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { rootMargin: "100px" }).observe(palco);
  const relogio = new THREE.Timer();
  let tempo = 0, medidos = 0, soma = 0;

  function quadro() {
    requestAnimationFrame(quadro);
    relogio.update();
    const dt = Math.min(relogio.getDelta(), 0.05);
    if (!visivel || document.hidden) return;
    if (!reduzido) tempo += dt;
    u.uTempo.value = tempo;
    fases();
    if (!reduzido) {
      const passo = dt / DURACAO;
      u.uForma.value = Math.min(Math.max(u.uForma.value + (chegar ? passo : -passo), 0), 1);
      // os picos sobem enquanto os pontos ainda pousam
      u.uPicos.value = suave(0.4, 1.0, u.uForma.value);
    }

    // Poeira: o raio do mouse, em coordenadas do grupo, empurra os pontos soltos
    empurra += ((sobre ? 1 : 0) - empurra) * (1 - Math.pow(0.05, dt));
    u.uEmpurra.value = reduzido ? 0 : empurra;
    if (sobre) {
      raio.setFromCamera(ndc, camera);
      inversa.copy(grupo.matrixWorld).invert();
      u.uRaioOrig.value.copy(raio.ray.origin).applyMatrix4(inversa);
      u.uRaioDir.value.copy(raio.ray.direction).transformDirection(inversa);
    }

    forca += ((dentro ? 1 : 0) - forca) * (1 - Math.pow(0.03, dt));
    u.uMouseForca.value = reduzido ? 0 : forca * (1 - u.uTransforma.value);
    u.uMouse.value.lerp(alvo, 1 - Math.pow(0.004, dt));

    // Os blocos aparecem com a transformação e saem com a dissolução
    const tr = u.uTransforma.value, dil = u.uDiluir.value;
    blocos.forEach((b, i) => {
      const atraso = i * 0.08;
      const v = Math.min(Math.max((tr - 0.35 - atraso) / 0.4, 0), 1) * (1 - Math.min(dil * 1.6, 1));
      b.material.opacity = v;
      b.position.y = FONTES[i].y + (1 - v) * 0.25 + Math.sin(tempo * 0.8 + i) * 0.03;
      b.visible = v > 0.01;
    });

    // Gira a cena: a superfície fica na diagonal; o núcleo gira devagar sobre si
    const giro = -0.55 + Math.sin(tempo * 0.12) * 0.08 + (u.uMouse.value.x / LARG) * forca * 0.06;
    grupo.rotation.y = reduzido ? -0.55 : giro + tr * (0.55 + Math.sin(tempo * 0.15) * 0.15);
    renderer.render(cena, camera);

    // Governador: quadros lentos baixam a resolução, até 1
    soma += dt; medidos++;
    if (medidos === 45) {
      if (soma / medidos > 0.022 && razao > 1) {
        razao = Math.max(1, razao - 0.25);
        renderer.setPixelRatio(razao); u.uPixel.value = razao; enquadrar();
      }
      medidos = 0; soma = 0;
    }
  }
  requestAnimationFrame(quadro);
}

/* ================= apoio ================= */

function temWebGL2() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}
function sorteador(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Bloco de vidro com um ícone de linha em âmbar, desenhado em canvas
function texturaBloco(icone) {
  const T = 128, c = document.createElement("canvas");
  c.width = c.height = T;
  const g = c.getContext("2d");
  const caixa = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  caixa(10, 10, T - 20, T - 20, 14);
  g.fillStyle = "rgba(143,179,212,0.10)"; g.fill();
  g.lineWidth = 2.5; g.strokeStyle = "rgba(170,205,235,0.55)"; g.stroke();
  caixa(14, 14, T - 28, 22, 10);
  g.fillStyle = "rgba(255,255,255,0.05)"; g.fill();      // reflexo no alto do vidro

  g.save();
  g.translate(T / 2, T / 2);
  g.strokeStyle = "#F3C26A"; g.fillStyle = "#F3C26A";
  g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
  g.shadowColor = "rgba(232,169,58,0.9)"; g.shadowBlur = 10;
  const linha = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  if (icone === "banco") {
    for (const y of [-16, 0, 16]) { g.beginPath(); g.ellipse(0, y, 20, 7, 0, 0, Math.PI * 2); g.stroke(); }
    linha([[-20, -16], [-20, 16]]); linha([[20, -16], [20, 16]]);
  } else if (icone === "tabela") {
    g.strokeRect(-22, -18, 44, 36);
    linha([[-22, -6], [22, -6]]); linha([[-22, 6], [22, 6]]); linha([[-6, -18], [-6, 18]]);
  } else if (icone === "grafico") {
    linha([[-22, 20], [22, 20]]);
    for (const [x, h] of [[-14, 14], [0, 28], [14, 20]]) linha([[x, 18], [x, 18 - h]]);
  } else if (icone === "codigo") {
    linha([[-10, -14], [-22, 0], [-10, 14]]); linha([[10, -14], [22, 0], [10, 14]]); linha([[4, -18], [-4, 18]]);
  } else if (icone === "nuvem") {
    g.beginPath();
    g.arc(-10, 4, 11, Math.PI * 0.5, Math.PI * 1.5); g.arc(4, -4, 14, Math.PI, Math.PI * 1.95);
    g.arc(16, 6, 9, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); g.stroke();
  } else {
    caixa(-22, -18, 44, 30, 8); g.stroke();
    linha([[-10, 12], [-14, 22], [0, 12]]);
    linha([[-12, -4], [12, -4]]);
  }
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ================= shaders ================= */

const VERTICE = /* glsl */ `
  uniform float uTempo, uForma, uPicos, uTransforma, uDiluir, uPixel, uTamanho, uMouseForca, uRaioNucleo, uEscalaSup, uPoeira, uEmpurra;
  uniform vec3 uRaioOrig, uRaioDir;
  uniform vec2 uMouse;
  uniform vec3 uNucleo;
  uniform vec3 uFontes[6];
  attribute vec4 aAleat;          // atraso da linha, aleatório, aleatório, tipo (1 = farol)
  attribute vec4 aForma;          // forma 2: modo (0 anel, 1 fio, 2 farol), a, b, fonte
  varying vec3 vCor;
  varying float vAlfa;
  varying float vLinha;

  float normal2(vec2 p, vec2 m, vec2 s) { vec2 d = (p - m) / s; return exp(-0.5 * dot(d, d)); }

  // Mistura de quatro normais bivariadas, com médias que derivam devagar
  float densidade(vec2 p) {
    float t = uTempo;
    float h = 1.00 * normal2(p, vec2(-0.35 + 0.12 * sin(t * 0.21), -0.15 + 0.08 * cos(t * 0.17)), vec2(0.42, 0.38))
            + 0.58 * normal2(p, vec2( 1.05 + 0.10 * cos(t * 0.19),  0.35), vec2(0.50, 0.42))
            + 0.42 * normal2(p, vec2(-1.35, 0.72 + 0.10 * sin(t * 0.23)), vec2(0.38, 0.48))
            + 0.24 * normal2(p, vec2( 0.60, -0.95), vec2(0.62, 0.30));
    h *= 0.93 + 0.07 * sin(t * 0.5);
    h += 0.42 * uMouseForca * normal2(p, uMouse, vec2(0.28));
    return h;
  }

  void main() {
    bool farol = aAleat.w > 0.5;
    vec2 g = position.xz;
    vec2 picoPrincipal = vec2(-0.35 + 0.12 * sin(uTempo * 0.21), -0.15 + 0.08 * cos(uTempo * 0.17));
    if (farol) g = picoPrincipal;

    /* ---- forma 1: a superfície ---- */
    float dens = densidade(g);
    vec3 sup = vec3(g.x, dens * 1.3 * uPicos, g.y) * uEscalaSup;
    float hn = clamp(dens * uPicos, 0.0, 1.0);
    vec3 corSup = mix(vec3(0.22, 0.42, 0.66), vec3(0.66, 0.82, 0.96), smoothstep(0.02, 0.45, hn));
    corSup = mix(corSup, vec3(1.0, 0.74, 0.32), smoothstep(0.55, 0.98, hn));
    corSup *= 1.0 + 1.1 * exp(-pow((fract(g.x * 0.2 - uTempo * 0.11 + aAleat.x * 3.7) - 0.5) * 16.0, 2.0));

    /* ---- forma 2: o núcleo e os fios ---- */
    vec3 nuc;
    vec3 corNuc;
    float fimFio = 1.0;
    if (aForma.x < 0.5) {
      // anel da esfera: latitude fixa, longitude girando
      float lat = aForma.y, lon = aForma.z + uTempo * 0.3;
      vec3 d = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
      float inclina = 0.35;
      d.yz = mat2(cos(inclina), -sin(inclina), sin(inclina), cos(inclina)) * d.yz;
      nuc = uNucleo + d * uRaioNucleo * (0.96 + 0.08 * aAleat.y);
      corNuc = mix(vec3(1.0, 0.72, 0.32), vec3(1.0, 0.92, 0.7), aAleat.z) * 0.9;
    } else if (aForma.x < 1.5) {
      // fio: curva da fonte até o núcleo, com os dados correndo por ela
      vec3 p0 = uFontes[int(aForma.w + 0.5)];
      vec3 c = mix(p0, uNucleo, 0.5) + vec3(0.0, 0.45, 0.0);
      float s = fract(aForma.y + uTempo * 0.09);
      nuc = mix(mix(p0, c, s), mix(c, uNucleo, s), s);
      float ang = aForma.z + s * 7.0 + uTempo * 0.6;
      float r = 0.085 * sin(3.14159 * s) + 0.012;
      nuc += vec3(cos(ang) * r, sin(ang) * r, sin(ang + 1.3) * r);
      fimFio = smoothstep(0.0, 0.06, s) * smoothstep(1.0, 0.86, s);
      corNuc = mix(vec3(0.55, 0.8, 0.98), vec3(1.0, 0.78, 0.4), smoothstep(0.45, 1.0, s));
      corNuc *= 1.0 + 1.4 * exp(-pow((fract(s * 2.5 - uTempo * 0.5) - 0.5) * 9.0, 2.0));
    } else {
      nuc = uNucleo;
      corNuc = vec3(1.0, 0.74, 0.34);
    }

    // Transformação: cada linha parte num instante próprio e faz um arco no caminho
    float tt = clamp((uTransforma * 1.5 - aAleat.x * 0.5), 0.0, 1.0);
    float et = tt * tt * (3.0 - 2.0 * tt);
    vec3 alvo = mix(sup, nuc, et);
    alvo.y += sin(et * 3.14159) * (0.3 + aAleat.y * 0.4);
    vec3 cor = mix(corSup, corNuc, et);

    // Chegada: cada ponto parte de um lugar ao acaso numa nuvem larga em volta da cena,
    // num instante próprio, e voa até o seu lugar na superfície, desacelerando ao pousar.
    // Os pontos se juntam aos poucos e a forma vai aparecendo do meio da nuvem.
    float r3 = fract(aAleat.y * 7.31), r4 = fract(aAleat.z * 5.17 + aAleat.y * 3.3);
    float t = clamp((uForma * 1.55 - r4 * 0.55) / 1.0, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    float az = aAleat.y * 6.2831, inc = acos(2.0 * aAleat.z - 1.0);
    float raioNuvem = 0.9 + r3 * 1.7;
    vec3 inicio = raioNuvem * vec3(sin(inc) * cos(az), cos(inc) * 0.7, sin(inc) * sin(az));
    // a nuvem gira devagar e cada grão flutua no seu ritmo, como poeira no ar
    float gn = uTempo * 0.05;
    inicio.xz = mat2(cos(gn), -sin(gn), sin(gn), cos(gn)) * inicio.xz;
    inicio += vec3(0.0, 0.55, 0.0) + 0.16 * vec3(
      sin(uTempo * 0.37 + aAleat.x * 31.0),
      sin(uTempo * 0.29 + aAleat.y * 17.0) * 0.7,
      cos(uTempo * 0.33 + aAleat.z * 23.0));
    // o mouse abre caminho na poeira: empurra para longe da linha de visão do cursor
    vec3 dm = inicio - uRaioOrig;
    vec3 perp = dm - uRaioDir * dot(dm, uRaioDir);
    float dist = length(perp);
    inicio += perp / max(dist, 1e-4) * 0.45 * exp(-dist * dist / 0.12) * uEmpurra;
    vec3 pos = mix(inicio, alvo, e);
    // um leve redemoinho no caminho, que some ao chegar
    float giroChegada = (1.0 - e) * 1.4;
    pos.xz = mat2(cos(giroChegada), -sin(giroChegada), sin(giroChegada), cos(giroChegada)) * pos.xz;

    // Saída: o caminho de volta, linha por linha e na mesma ordem: sobem e somem
    float ts = clamp((uDiluir * 1.6 - aAleat.x * 0.6) / 1.0, 0.0, 1.0);
    float es = ts * ts;
    vec3 topo = vec3(pos.x, pos.y + 2.0 + aAleat.y * 0.4, pos.z);
    pos = mix(pos, topo, es);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float tamFarol = mix(46.0, 120.0, et);
    gl_PointSize = (farol ? tamFarol : uTamanho * (0.65 + aAleat.z * 0.7) * (1.0 + (1.0 - e) * 0.7)) * uPixel * (5.5 / -mv.z);

    if (farol) cor = vec3(1.0, 0.72, 0.3);
    vCor = cor;
    float surge = uPoeira * mix(0.75, 1.0, e);
    float brilhoFarol = mix(uPicos * 0.55, 0.75, et);
    vAlfa = surge * mix(1.0, fimFio, et) * (1.0 - es) * (farol ? brilhoFarol : 1.0);
    // As linhas só se acendem quando os pontos já pousaram: em voo, elas cruzariam a tela
    vLinha = smoothstep(0.8, 1.0, e) * smoothstep(0.75, 1.0, uForma);
  }
`;

const FRAGMENTO = /* glsl */ `
  uniform float uEhLinha;
  varying vec3 vCor;
  varying float vAlfa;
  varying float vLinha;
  void main() {
    if (uEhLinha > 0.5) { gl_FragColor = vec4(vCor, vAlfa * vLinha * 0.42); return; }
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    a *= a;
    gl_FragColor = vec4(vCor, a * vAlfa * 0.9);
  }
`;

// O símbolo do herói em 3D: o Σ e a integral feitos de milhares de pontos de luz.
//
// Os pontos saem das duas camadas que já existiam (sigma-camada.webp e
// integral-camada.webp): cada ponto pega a posição e a cor de um pixel delas, então o
// símbolo em 3D tem exatamente o desenho e o cromo azul e âmbar da imagem.
//
// O que acontece:
//   abertura   os pontos começam espalhados, como uma nuvem de dados, e se montam:
//              o Σ vem da direita, a integral da esquerda e pousa por cima
//   varredura  um brilho atravessa o símbolo na diagonal depois da montagem (e a cada 9 s)
//   mouse      afasta e acende os pontos perto do cursor; o símbolo gira de leve atrás dele
//   clique     manda uma onda de luz pelo símbolo
//   rolagem    ao sair do herói, o símbolo se desfaz em pontos soltos
//
// Desempenho: três níveis de quantidade de pontos e um "governador" que baixa a
// resolução e depois a quantidade se os quadros demorarem. Fora da tela, não desenha.

import * as THREE from "./vendor/three.module.js";

const CAMADAS = {
  sigma: "assets/img/hero/sigma-camada.webp",
  integral: "assets/img/hero/integral-camada.webp",
};
const NIVEIS = [18000, 11000, 6000];       // pontos do símbolo por nível de qualidade
const POEIRA = 700;                         // pontos soltos ao fundo
const PROPORCAO = 790 / 1105;               // largura / altura das camadas

export async function iniciarHeroi3D() {
  const heroi = document.querySelector(".hero");
  const canvas = heroi && heroi.querySelector(".hero-canvas");
  if (!canvas) throw new Error("herói sem canvas");
  if (!temWebGL2()) throw new Error("navegador sem WebGL 2");

  const celular = matchMedia("(max-width: 900px)").matches;
  const nivel = celular || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 0;
  const total = NIVEIS[nivel];

  const [sigma, integral] = await Promise.all([lerCamada(CAMADAS.sigma), lerCamada(CAMADAS.integral)]);
  // Cada camada recebe pontos na proporção da sua área: a densidade fica igual nas duas
  const nSigma = Math.round(total * sigma.length / (sigma.length + integral.length));
  const geo = montarGeometria(sigma, integral, nSigma, total - nSigma);

  /* ---------- cena ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  let razaoMax = Math.min(devicePixelRatio || 1, celular ? 1.5 : 2);
  renderer.setPixelRatio(razaoMax);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 6);

  const u = {
    uTempo: { value: 0 },
    uMontagem: { value: 0 },
    uRolagem: { value: 0 },
    uPixel: { value: razaoMax },
    uTamanho: { value: celular ? 4.6 : 4.2 },
    uOpacidade: { value: 1 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uMouseForca: { value: 0 },
    uRaio: { value: 0.55 },
    uPulsoOrigem: { value: new THREE.Vector3() },
    uPulsoT: { value: -1 },
    uVarredura: { value: -9 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERTICE, fragmentShader: FRAGMENTO,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const simbolo = new THREE.Points(geo, material);
  simbolo.frustumCulled = false;
  const grupo = new THREE.Group();
  grupo.add(simbolo);
  cena.add(grupo);

  const poeira = new THREE.Points(geometriaPoeira(), material);
  poeira.frustumCulled = false;
  cena.add(poeira);

  /* ---------- enquadramento ---------- */
  // O símbolo fica à direita do texto no computador e atrás dele, apagado, no celular.
  // A altura e o centro vêm do bloco de texto do herói, então a faixa da Tabela 1
  // embaixo nunca fica por cima do símbolo.
  const bloco = heroi.querySelector(".hero-grid");
  const texto = heroi.querySelector(".hero-texto");
  let altVisivel = 1, largVisivel = 1;
  function enquadrar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    altVisivel = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    largVisivel = altVisivel * camera.aspect;

    const rc = canvas.getBoundingClientRect(), rb = bloco.getBoundingClientRect();
    const centroBloco = (rb.top + rb.height / 2 - rc.top) / h;          // 0 em cima, 1 embaixo
    const estreito = w < 900;
    if (estreito) {
      // Celular: o símbolo ocupa o espaço livre acima do texto, centralizado
      const rt = texto.getBoundingClientRect();
      const espaco = Math.max((rt.top - rc.top) / h, 0.1);
      const altSimbolo = Math.min(espaco * altVisivel * 0.82, largVisivel * 0.7 / PROPORCAO);
      grupo.scale.setScalar(altSimbolo);
      grupo.position.set(0, altVisivel * (0.5 - espaco * 0.55), 0);
    } else {
      // Computador: à direita do texto, sem passar da borda (meia largura + margem)
      const altSimbolo = Math.min(altVisivel * 0.74, largVisivel * 0.4 / PROPORCAO);
      const meia = altSimbolo * PROPORCAO / 2;
      grupo.scale.setScalar(altSimbolo);
      grupo.position.set(
        Math.min(largVisivel * 0.24, largVisivel / 2 - meia - largVisivel * 0.05),
        altVisivel * (0.5 - centroBloco),
        0,
      );
    }
  }
  enquadrar();
  new ResizeObserver(enquadrar).observe(canvas);

  /* ---------- mouse e clique ---------- */
  const ponteiro = new THREE.Vector2(0, 0);          // -1..1 na tela, suavizado
  const alvoPonteiro = new THREE.Vector2(0, 0);
  const mouseMundo = new THREE.Vector3(99, 99, 0);
  let dentro = false;
  const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  function paraMundo(ndc, saida) {
    raio.setFromCamera(ndc, camera);
    return raio.ray.intersectPlane(plano, saida);
  }
  heroi.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    alvoPonteiro.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    dentro = true;
  });
  heroi.addEventListener("pointerleave", () => { dentro = false; });
  heroi.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, input, textarea, table")) return;
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    if (paraMundo(ndc, u.uPulsoOrigem.value)) u.uPulsoT.value = 0;
  });

  /* ---------- laço de desenho ---------- */
  let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(heroi);

  const relogio = new THREE.Timer();
  let tempo = 0, montagem = 0, forca = 0, primeiro = true;
  let medidos = 0, soma = 0, pontosAtivos = total;
  const MONTAGEM_FIM = 3.0;                   // segundos até o último ponto pousar

  function quadro() {
    requestAnimationFrame(quadro);
    relogio.update();
    const dt = Math.min(relogio.getDelta(), 0.05);
    if (!visivel || document.hidden) return;

    tempo += dt;
    montagem += dt;
    u.uTempo.value = tempo;
    u.uMontagem.value = montagem;

    // Varredura de brilho: logo depois da montagem e a cada 9 s
    const ciclo = (montagem - MONTAGEM_FIM + 0.4) % 9;
    u.uVarredura.value = montagem > MONTAGEM_FIM - 0.4 ? -1.6 + ciclo * 2.2 : -9;

    // Onda do clique
    if (u.uPulsoT.value >= 0) { u.uPulsoT.value += dt; if (u.uPulsoT.value > 3) u.uPulsoT.value = -1; }

    // Rolagem: 0 com o herói inteiro na tela, 1 quando ele quase saiu
    const rh = heroi.getBoundingClientRect();
    u.uRolagem.value = THREE.MathUtils.clamp(-rh.top / (rh.height * 0.85), 0, 1);

    // Mouse suavizado: o símbolo segue com atraso, como algo com peso
    ponteiro.lerp(alvoPonteiro, 1 - Math.pow(0.002, dt));
    forca += ((dentro ? 1 : 0) - forca) * (1 - Math.pow(0.02, dt));
    u.uMouseForca.value = forca;
    if (paraMundo(ponteiro, mouseMundo)) u.uMouse.value.copy(mouseMundo);

    grupo.rotation.y = ponteiro.x * 0.22 + Math.sin(tempo * 0.27) * 0.07;
    grupo.rotation.x = -ponteiro.y * 0.12 + Math.sin(tempo * 0.21) * 0.03;
    camera.position.x = ponteiro.x * 0.12;
    camera.position.y = ponteiro.y * 0.08;
    camera.lookAt(0, 0, 0);

    renderer.render(cena, camera);
    if (primeiro) { primeiro = false; heroi.classList.add("heroi-3d"); }

    // Governador: se a média de 45 quadros passar de 22 ms, baixa a resolução;
    // já na resolução mínima, baixa a quantidade de pontos (até 4.500)
    soma += dt; medidos++;
    if (medidos === 45) {
      const media = soma / medidos;
      if (media > 0.022 && montagem > 1) {
        if (razaoMax > 1) {
          razaoMax = Math.max(1, razaoMax - 0.25);
          renderer.setPixelRatio(razaoMax);
          u.uPixel.value = razaoMax;
          enquadrar();
        } else if (pontosAtivos > 4500) {
          pontosAtivos = Math.max(4500, Math.round(pontosAtivos * 0.7));
          geo.setDrawRange(0, pontosAtivos);
        }
      }
      medidos = 0; soma = 0;
    }
  }
  requestAnimationFrame(quadro);
}

/* ================= pontos ================= */

function temWebGL2() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}

// Lê uma camada e devolve os pixels opacos como [x, y, r, g, b] (x e y de -0,5 a 0,5)
async function lerCamada(url) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, w, h).data;
  const px = [];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 200) px.push(x, y);
    }
  }
  return { w, h, d, px, length: px.length / 2 };
}

// Embaralhamento determinístico: o símbolo sai igual em toda visita
function sorteador(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function montarGeometria(sigma, integral, nS, nI) {
  const n = nS + nI;
  const alvo = new Float32Array(n * 3), origem = new Float32Array(n * 3);
  const cor = new Float32Array(n * 3), aleat = new Float32Array(n * 4);
  const r = sorteador(7);

  // Os pontos das duas camadas são intercalados ao acaso; assim, se o governador
  // cortar o fim da lista, o símbolo perde densidade por igual em vez de perder um pedaço
  const ordem = new Uint8Array(n);
  ordem.fill(1, nS);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = ordem[i]; ordem[i] = ordem[j]; ordem[j] = t; }

  for (let k = 0; k < n; k++) {
    const eIntegral = ordem[k] === 1;
    const cam = eIntegral ? integral : sigma;
    const p = Math.floor(r() * cam.length);
    const px = cam.px[p * 2], py = cam.px[p * 2 + 1];
    const i = (py * cam.w + px) * 4;

    // posição no símbolo: altura 1, centro em 0
    const x = ((px + r()) / cam.w - 0.5) * PROPORCAO;
    const y = 0.5 - (py + r()) / cam.h;
    const z = (eIntegral ? 0.045 : -0.02) + (r() - 0.5) * 0.03;
    alvo.set([x, y, z], k * 3);

    // origem: uma nuvem larga, do lado de onde cada forma vem
    const lado = eIntegral ? -1 : 1;
    const ang = r() * Math.PI * 2, raio = 0.6 + Math.pow(r(), 0.6) * 1.6;
    origem.set([
      x + lado * (0.9 + r() * 1.4) + Math.cos(ang) * raio * 0.5,
      y + Math.sin(ang) * raio * 0.55,
      z + (r() - 0.5) * 2.2,
    ], k * 3);

    // cor do pixel, com um piso de brilho para o azul escuro não sumir no fundo
    const cr = cam.d[i] / 255, cg = cam.d[i + 1] / 255, cb = cam.d[i + 2] / 255;
    cor.set([cr * 0.8 + 0.12, cg * 0.8 + 0.15, cb * 0.8 + 0.2], k * 3);

    // atraso da montagem, fase do respiro, tamanho, grupo (0 Σ, 1 integral)
    aleat.set([r(), r(), r(), eIntegral ? 1 : 0], k * 4);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(alvo, 3));
  g.setAttribute("aOrigem", new THREE.BufferAttribute(origem, 3));
  g.setAttribute("aCor", new THREE.BufferAttribute(cor, 3));
  g.setAttribute("aAleat", new THREE.BufferAttribute(aleat, 4));
  return g;
}

// Poeira: pontos fixos ao fundo, em três profundidades, que dão escala e paralaxe
function geometriaPoeira() {
  const r = sorteador(19);
  const pos = new Float32Array(POEIRA * 3), cor = new Float32Array(POEIRA * 3), aleat = new Float32Array(POEIRA * 4);
  for (let k = 0; k < POEIRA; k++) {
    pos.set([(r() - 0.5) * 9, (r() - 0.5) * 5, -0.5 - r() * 4], k * 3);
    const ambar = r() < 0.18;
    cor.set(ambar ? [0.42, 0.3, 0.12] : [0.18, 0.26, 0.38], k * 3);
    aleat.set([r() * 0.6, r(), r() * 0.7, 2], k * 4);       // grupo 2: poeira
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aOrigem", new THREE.BufferAttribute(pos.slice(), 3));
  g.setAttribute("aCor", new THREE.BufferAttribute(cor, 3));
  g.setAttribute("aAleat", new THREE.BufferAttribute(aleat, 4));
  return g;
}

/* ================= shaders ================= */

const VERTICE = /* glsl */ `
  uniform float uTempo, uMontagem, uRolagem, uPixel, uTamanho, uMouseForca, uRaio, uPulsoT, uVarredura;
  uniform vec3 uMouse, uPulsoOrigem;
  attribute vec3 aOrigem, aCor;
  attribute vec4 aAleat;            // atraso, fase, tamanho, grupo
  varying vec3 vCor;
  varying float vAlfa;

  float suave(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

  void main() {
    bool poeira = aAleat.w > 1.5;

    // Montagem: cada ponto parte num instante (a integral um pouco depois) e leva 1,7 s
    float atraso = aAleat.x * 1.0 + aAleat.w * 0.3;
    float p = poeira ? 1.0 : clamp((uMontagem - atraso) / 1.7, 0.0, 1.0);
    float e = suave(p);
    vec3 pos = mix(aOrigem, position, e);
    pos.z += sin(e * 3.14159) * (aAleat.y - 0.5) * 0.7;       // trajetória em arco

    // Respiro: o símbolo nunca fica totalmente parado
    float fase = aAleat.y * 6.2831;
    float amp = poeira ? 0.06 : 0.004;
    pos += vec3(sin(uTempo * 0.5 + fase), cos(uTempo * 0.42 + fase * 1.3), sin(uTempo * 0.35 + fase * 0.7)) * amp;

    // Rolagem: o símbolo se desfaz em pontos que se afastam e sobem
    if (!poeira) {
      vec3 dir = normalize(vec3(position.xy, 0.25) + (vec3(aAleat.y, aAleat.z, aAleat.x) - 0.5) * 0.9);
      pos += dir * uRolagem * (0.4 + aAleat.z * 1.3);
      pos.y += uRolagem * uRolagem * 0.5 * aAleat.x;
    }

    vec4 mundo = modelMatrix * vec4(pos, 1.0);

    // Mouse: afasta e acende os pontos perto do cursor
    vec2 d = mundo.xy - uMouse.xy;
    float infl = smoothstep(uRaio, 0.0, length(d)) * uMouseForca * e * (poeira ? 0.3 : 1.0);
    mundo.xy += normalize(d + 1e-5) * infl * 0.16;
    mundo.z += infl * 0.2;

    // Clique: um anel de luz que corre para fora e perde força
    float onda = 0.0;
    if (uPulsoT >= 0.0) {
      vec2 dp = mundo.xy - uPulsoOrigem.xy;
      float frente = uPulsoT * 2.4;
      onda = exp(-pow((length(dp) - frente) * 5.0, 2.0)) * exp(-uPulsoT * 1.3);
      mundo.xy += normalize(dp + 1e-5) * onda * 0.07;
      mundo.z += onda * 0.12;
    }

    vec4 mv = viewMatrix * mundo;
    gl_Position = projectionMatrix * mv;
    float tam = uTamanho * (0.55 + aAleat.z * 0.9) * (poeira ? 1.6 : 1.0);
    gl_PointSize = tam * uPixel * (6.0 / -mv.z);

    // Varredura: uma faixa de brilho que atravessa o símbolo na diagonal
    float diag = position.x * 0.7 + position.y;
    float varre = poeira ? 0.0 : exp(-pow((diag - uVarredura) * 6.0, 2.0)) * e;

    vCor = aCor * (1.0 + infl * 1.6 + varre * 1.5 + onda * 2.2);
    float chegada = poeira ? smoothstep(0.0, 1.5, uMontagem) : mix(0.3, 1.0, e) * smoothstep(0.0, 0.5, uMontagem);
    vAlfa = chegada * (1.0 - uRolagem * (poeira ? 0.3 : 0.9));
  }
`;

const FRAGMENTO = /* glsl */ `
  uniform float uOpacidade;
  varying vec3 vCor;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.08, d);
    a = a * a * (3.0 - 2.0 * a);
    gl_FragColor = vec4(vCor, a * vAlfa * uOpacidade * 0.8);
  }
`;

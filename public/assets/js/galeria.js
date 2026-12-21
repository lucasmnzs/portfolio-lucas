// Galeria em pop-up, sem biblioteca externa. Os dados vêm de galerias.js.
// As imagens só são baixadas quando a galeria abre.
(function(){
  var GALERIAS = window.GALERIAS || {};
  var lb = document.getElementById("lb");
  if(!lb) return;
  var img = document.getElementById("lbImg"),
      cap = document.getElementById("lbCap"),
      pills = document.getElementById("lbPills"),
      prev = document.getElementById("lbPrev"),
      next = document.getElementById("lbNext"),
      tit = document.getElementById("lbTitle"),
      nota = document.getElementById("lbNote"),
      stage = document.getElementById("lbStage"),
      hint = document.getElementById("lbHint");
  var atual = null, i = 0, voltarPara = null;

  // Página em inglês (en.html): textos e legendas vêm dos campos "...En" de galerias.js
  var EN = /^en/i.test(document.documentElement.lang);
  function txt(o, campo){ return (EN && o[campo + "En"]) || o[campo]; }
  var DICA_ENCAIXADA = EN ? "Click the image to see it full size" : "Clique na imagem para ver em tamanho real";
  var DICA_ZOOM = EN ? "Drag to pan. Click again to fit the screen" : "Arraste para percorrer. Clique de novo para encaixar na tela";

  function semZoom(){
    stage.classList.remove("is-zoom");
    stage.scrollTop = 0; stage.scrollLeft = 0;
    hint.textContent = DICA_ENCAIXADA;
  }
  img.addEventListener("click", function(){
    var z = stage.classList.toggle("is-zoom");
    hint.textContent = z ? DICA_ZOOM : DICA_ENCAIXADA;
    if(!z){ stage.scrollTop = 0; stage.scrollLeft = 0; }
  });

  function pintar(){
    var it = atual.itens[i];
    // troca suave: a imagem esmaece, a nova carrega e reaparece (sem salto seco)
    var nova = (atual.pasta || "") + it.src;
    if (img.getAttribute("src") && img.getAttribute("src") !== nova) {
      img.classList.add("trocando");
      img.onload = img.onerror = function(){ img.classList.remove("trocando"); };
    }
    img.src = nova;
    img.alt = txt(it, "cap");
    cap.textContent = txt(it, "cap");
    semZoom();
    prev.disabled = (i === 0);
    next.disabled = (i === atual.itens.length - 1);
    Array.prototype.forEach.call(pills.children, function(b, n){
      b.classList.toggle("on", n === i);
      b.setAttribute("aria-current", n === i ? "true" : "false");
    });
  }
  function ir(n){
    if(n < 0 || n >= atual.itens.length) return;
    i = n; pintar();
  }
  function abrir(chave, origem){
    atual = GALERIAS[chave];
    if(!atual) return;
    voltarPara = origem || null;
    tit.textContent = txt(atual, "titulo");
    nota.textContent = txt(atual, "nota");
    pills.innerHTML = "";
    atual.itens.forEach(function(_, n){
      var b = document.createElement("button");
      b.type = "button"; b.className = "lb-pill"; b.textContent = String(n+1);
      b.setAttribute("aria-label", (EN ? "Go to image " : "Ir para a imagem ") + (n+1));
      b.addEventListener("click", function(){ ir(n); });
      pills.appendChild(b);
    });
    i = 0; pintar();
    lb.hidden = false;
    requestAnimationFrame(function(){ lb.classList.add("is-open"); });
    document.body.classList.add("lb-lock");
    setTimeout(function(){ next.focus(); }, 60);
  }
  function fechar(){
    lb.classList.remove("is-open");
    document.body.classList.remove("lb-lock");
    setTimeout(function(){ lb.hidden = true; img.removeAttribute("src"); }, 220);
    if(voltarPara) voltarPara.focus();
  }

  document.querySelectorAll(".lb-open").forEach(function(btn){
    btn.addEventListener("click", function(){ abrir(btn.dataset.galeria, btn); });
  });
  lb.querySelectorAll("[data-fechar]").forEach(function(el){
    el.addEventListener("click", fechar);
  });
  prev.addEventListener("click", function(){ ir(i-1); });
  next.addEventListener("click", function(){ ir(i+1); });
  document.addEventListener("keydown", function(e){
    if(lb.hidden) return;
    if(e.key === "Escape") fechar();
    else if(e.key === "ArrowLeft") ir(i-1);
    else if(e.key === "ArrowRight") ir(i+1);
    else if(e.key === "Tab"){
      var f = lb.querySelectorAll("button:not([disabled])");
      if(!f.length) return;
      var pri = f[0], ult = f[f.length-1];
      if(e.shiftKey && document.activeElement === pri){ e.preventDefault(); ult.focus(); }
      else if(!e.shiftKey && document.activeElement === ult){ e.preventDefault(); pri.focus(); }
    }
  });
})();

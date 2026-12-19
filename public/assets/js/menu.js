// Menu do celular: o botão abre e fecha o painel de seções.
// Fecha ao escolher uma seção, ao tocar fora, com Esc ou se a tela crescer.
(function(){
  var barra = document.querySelector(".topbar");
  var botao = barra && barra.querySelector(".menu-botao");
  var painel = document.getElementById("menu-principal");
  var fundo = barra && barra.querySelector(".menu-fundo");
  if (!botao || !painel) return;

  function abrir(sim){
    barra.classList.toggle("menu-aberto", sim);
    document.body.classList.toggle("trava-rolagem", sim);
    botao.setAttribute("aria-expanded", sim ? "true" : "false");
    var en = /^en/i.test(document.documentElement.lang);
    botao.setAttribute("aria-label", sim ? (en ? "Close menu" : "Fechar menu") : (en ? "Open menu" : "Abrir menu"));
    if (sim) { var primeiro = painel.querySelector("a"); if (primeiro) primeiro.focus(); }
  }
  function aberto(){ return barra.classList.contains("menu-aberto"); }

  botao.addEventListener("click", function(){ abrir(!aberto()); });
  painel.addEventListener("click", function(e){ if (e.target.closest("a")) abrir(false); });
  if (fundo) fundo.addEventListener("click", function(){ abrir(false); });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && aberto()) { abrir(false); botao.focus(); }
  });
  window.matchMedia("(min-width:761px)").addEventListener("change", function(m){
    if (m.matches) abrir(false);
  });
})();

// Abre e fecha os projetos recolhíveis da seção "Projetos".
(function(){
  document.querySelectorAll(".proj-toggle").forEach(function(b){
    b.addEventListener("click", function(){
      var art = b.closest(".proj-item"), aberto = art.classList.toggle("is-open");
      b.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  });
})();

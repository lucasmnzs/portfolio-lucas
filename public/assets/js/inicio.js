// Roda no <head>, antes do primeiro desenho. Marca a página com "mov" para o CSS esconder
// o que vai ser revelado com movimento, sem o texto aparecer e sumir num piscar.
// Se movimento.js não assumir em 3,5 s (erro, script bloqueado), a marca sai e tudo aparece.
(function(){
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var raiz = document.documentElement;
  raiz.classList.add("mov");
  setTimeout(function(){
    if (!raiz.classList.contains("mov-pronto")) raiz.classList.remove("mov");
  }, 3500);
})();

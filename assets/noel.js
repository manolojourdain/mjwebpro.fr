/* Offre de Noël.
   Masque les blocs [data-noel] après le 24/12/2026 à 23:59 (Europe/Paris),
   soit à partir du 25/12/2026 à 00:00, heure de Paris (UTC+1).
   Sans ce script, le HTML reste affiché tel quel.
   Retrait manuel : supprimer les blocs <!-- OFFRE DE NOEL -->, ce fichier
   et assets/noel.css, ainsi que leurs balises link et script. */
(function () {
  var fin = Date.parse("2026-12-25T00:00:00+01:00");
  if (isNaN(fin) || Date.now() < fin) return;
  document.documentElement.classList.add("noel-expiree");
  function retirer() {
    var blocs = document.querySelectorAll("[data-noel]");
    for (var i = 0; i < blocs.length; i++) blocs[i].remove();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retirer);
  else retirer();
})();
